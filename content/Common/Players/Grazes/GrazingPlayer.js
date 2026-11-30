export class GrazingPlayer extends ModPlayer {
    constructor() {
        super();
        this.grazedProjectiles = new Set();
        this.grazedNPCs = new Set();

        this.BaseGrazeRadius = 59;
        this.grazeRadius = this.BaseGrazeRadius;
        this.grazeRadiusBonus = 0;

        this.grazeCount = 0;
        this.grazeTrueCount = 0;
        this.aliveTicks = 0;

        this.grazeDamageBonus = 0;
        this.grazeCritBonus = 0;
        this.grazeDefenseBonus = 0;
        this.grazeSpeedBonus = 0;

        this.milestones = [];
        this.currentMilestoneIndex = -1;
        this.BoundedGrazeModeActive = false;
    }

    get GrazeRadiusFinal() {
        return this.grazeRadius + this.grazeRadiusBonus;
    }

    EnsureMilestones() {
        if (this.milestones.length > 0) return;
        const raw = [
            // [threshold, dmgBonus, critBonus, speedBonus, defenseBonus]
            [100,    0.05,  5,   0.01, 4],
            [250,    0.10,  10,  0.02, 9],
            [1000,   0.20,  15,  0.04, 18],
            [2500,   0.30,  20,  0.06, 27],
            [5000,   0.45,  30,  0.08, 40],   // 5
            [10000,  0.60,  40,  0.10, 53],
            [17500,  0.75,  50,  0.12, 67],
            [22500,  1.00,  60,  0.15, 80],
            [32500,  1.30,  70,  0.18, 93],
            [45000,  1.60,  80,  0.21, 108],  // 10
            [60000,  2.00,  90,  0.30, 135],
            [80000,  2.40,  100, 0.40, 160],
            [100000, 2.80,  120, 0.50, 200],  // 13
            [110000, 3.20,  150, 0.70, 250],
            [120000, 3.60,  200, 0.90, 320],  // 15
            [145000, 4.00,  250, 1.10, 400],
            [170000, 5.00,  300, 1.40, 490],
            [190000, 6.50,  400, 1.70, 600],
            [200000, 8.20,  500, 2.00, 800],
            [250000, 10.00, 600, 2.50, 1000]  // 20
        ];

        this.milestones = raw.map(r => ({
            threshold: r[0],
            dmgBonus: r[1],
            critBonus: r[2],
            speedBonus: r[3],
            defenseBonus: r[4]
        }));
    }

    Initialize() {
        this.grazeCount = 0;
        this.grazeTrueCount = 0;
        this.aliveTicks = 0;
        this.currentMilestoneIndex = -1;
        this.EnsureMilestones();
    }

    ShowText(rect, color, text, dramatic) {
        const CT = typeof CombatText !== "undefined" ? CombatText : Terraria.CombatText;
        CT["NewText(Rectangle location, Color color, string text, bool dramatic, bool dot)"](rect, color, text, dramatic, false);
    }

    ChatMsg(text, color) {
        const M = typeof Main !== "undefined" ? Main : Terraria.Main;
        M["NewText(string newText, Color color, bool onlyCurrentPlayer)"](text, color, false);
    }

    SquaredDist(p, rect) {
        const dx = Math.max(rect.Left, Math.min(p.X, rect.Right)) - p.X;
        const dy = Math.max(rect.Top, Math.min(p.Y, rect.Bottom)) - p.Y;
        return dx * dx + dy * dy;
    }

    ResetEffects() {
        this.grazeRadiusBonus = 0;
        this.grazeDamageBonus = 0;
        this.grazeCritBonus = 0;
        this.grazeDefenseBonus = 0;
        this.grazeSpeedBonus = 0;
    }

    PostUpdateEquips() {
        this.EnsureMilestones();
        this.RecalculateMilestoneBonuses();

        if (this.BoundedGrazeModeActive || this.currentMilestoneIndex < 0) return;

        const p = this.Player;
        // Defensa
        p.statDefense += this.grazeDefenseBonus;

        // Daño a todas las clases
        if (this.grazeDamageBonus > 0) {
            p.meleeDamage += this.grazeDamageBonus;
            p.rangedDamage += this.grazeDamageBonus;
            p.magicDamage += this.grazeDamageBonus;
            p.minionDamage += this.grazeDamageBonus;
        }

        // Probabilidad de crítico (en Terraria 1.4.4 móvil son enteros)
        if (this.grazeCritBonus > 0) {
            const critInt = Math.floor(this.grazeCritBonus);
            p.meleeCrit += critInt;
            p.rangedCrit += critInt;
            p.magicCrit += critInt;
        }

        // Velocidad de ataque cuerpo a cuerpo y movimiento general
        if (this.grazeSpeedBonus > 0) {
            p.meleeSpeed += this.grazeSpeedBonus;
            p.moveSpeed += this.grazeSpeedBonus;
        }
    }

    PostUpdate() {
        globalThis.UnboundReverie = globalThis.UnboundReverie || {};
        globalThis.UnboundReverie._activeGrazingPlayer = globalThis.UnboundReverie._activeGrazingPlayer || {};
        globalThis.UnboundReverie._activeGrazingPlayer[this.Player.whoAmI] = this;

        this.EnsureMilestones();
        const p = this.Player;

        if (!p.active || p.dead) {
            this.aliveTicks = 0;
            return;
        }

        this.aliveTicks++;
        if (this.aliveTicks < 30) return; // espera 30 ticks (~0.5 s)

        const r2 = this.GrazeRadiusFinal * this.GrazeRadiusFinal;
        const center = p.Center;
        const M = typeof Main !== "undefined" ? Main : Terraria.Main;

        // Revisar proyectiles hostiles
        for (let i = 0; i < M.maxProjectiles; i++) {
            const proj = M.projectile[i];
            if (proj && proj.active && proj.hostile && !proj.friendly && proj.damage > 0 && !this.grazedProjectiles.has(i)) {
                if (this.SquaredDist(center, proj.Hitbox) <= r2) {
                    this.TryRegisterGraze();
                    this.grazedProjectiles.add(i);

                    if (proj.damage > 99) this.grazeCount++;
                    if (proj.damage > 999) this.grazeCount += 3;
                    if (proj.damage > 9999) this.grazeCount += 7;
                }
            }
        }

        for (const id of this.grazedProjectiles) {
            if (id < 0 || id >= M.maxProjectiles || !M.projectile[id] || !M.projectile[id].active) {
                this.grazedProjectiles.delete(id);
            }
        }

        // Revisar NPCs hostiles
        for (let i = 0; i < M.maxNPCs; i++) {
            const npc = M.npc[i];
            if (npc && npc.active && !npc.friendly && !npc.dontTakeDamage && npc.damage > 0 && !this.grazedNPCs.has(i)) {
                if (this.SquaredDist(center, npc.Hitbox) <= r2) {
                    this.TryRegisterGraze();
                    this.grazedNPCs.add(i);

                    if (npc.damage > 99) this.grazeCount++;
                    if (npc.damage > 999) this.grazeCount += 3;
                    if (npc.damage > 9999) this.grazeCount += 7;
                }
            }
        }

        for (const id of this.grazedNPCs) {
            if (id < 0 || id >= M.maxNPCs || !M.npc[id] || !M.npc[id].active) {
                this.grazedNPCs.delete(id);
            }
        }
    }

    TryRegisterGraze() {
        this.grazeCount++;
        this.grazeTrueCount++;
        this.CheckMilestone();
        this.ShowText(this.Player.getRect(), Color.Pink, "Graze!", false);
    }

    CheckMilestone() {
        this.EnsureMilestones();
        for (let i = this.milestones.length - 1; i > this.currentMilestoneIndex; i--) {
            if (this.grazeCount >= this.milestones[i].threshold) {
                this.ApplyMilestone(i);
                break;
            }
        }
    }

    ApplyMilestone(idx) {
        this.currentMilestoneIndex = idx;
        const nextIdx = idx + 1;
        const nextText = nextIdx < this.milestones.length
            ? `Next threshold: ${this.milestones[nextIdx].threshold}`
            : "MAX MILESTONE REACHED!";

        this.ShowText(this.Player.getRect(), Color.MediumPurple, `Graze Milestone ${idx + 1}!`, true);
        this.ChatMsg(`Graze Milestone ${idx + 1}! (${this.grazeCount} grazes) - ${nextText}`, Color.MediumPurple);
    }

    RecalculateMilestoneBonuses() {
        if (this.BoundedGrazeModeActive || this.currentMilestoneIndex < 0) return;
        const m = this.milestones[this.currentMilestoneIndex];
        this.grazeDamageBonus = m.dmgBonus;
        this.grazeCritBonus = m.critBonus;
        this.grazeDefenseBonus = m.defenseBonus;
        this.grazeSpeedBonus = m.speedBonus;
    }

    SaveData(tag) {
        if (this.grazeTrueCount > 0) tag.Set("grazeTrueCount", this.grazeTrueCount);
        if (this.grazeCount > 0) tag.Set("grazeCount", this.grazeCount);
        if (this.currentMilestoneIndex >= 0) tag.Set("currentMilestone", this.currentMilestoneIndex);
    }

    LoadData(tag) {
        this.EnsureMilestones();
        if (tag.ContainsKey("grazeTrueCount")) this.grazeTrueCount = tag.GetInt("grazeTrueCount");
        if (tag.ContainsKey("grazeCount")) this.grazeCount = tag.GetInt("grazeCount");
        if (tag.ContainsKey("currentMilestone")) this.currentMilestoneIndex = tag.GetInt("currentMilestone");
        this.CheckMilestone();
    }
}
