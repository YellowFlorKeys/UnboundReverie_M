export class DreamParryCharge extends ModPlayer {
    constructor() {
        super();
        this.ParryResource = 0;
        this.MaxParryResource = 200;
        this.ParryResourceBonus = 0;
        this.DreamOsmosisCostBase = 100;
        this.DreamOsmosisDiscount = 0;
        this.DreamOverdriveCostBase = 200;
        this.DreamOverdriveDiscount = 0;
        this.damageBuff = 1.0;
        this.ResourceGainOnParryBase = 10;
        this.ResourceGainOnParryBonus = 0;
        this.OsmoticForce = 100;
        this.OverdrivenForce = 100;
        this.DreamOsmoticForce = 100;
        this.DreamOverdrivenForce = 100;
        this.parryCount = 0;
        this.osmosisCount = 0;
        this.overdriveCount = 0;
        this.BaseOverdriveDuration = 180;
        this.OverdriveDurationBonus = 0;
        this.OverdriveDurationBonusPerTier = 5;
        this.overdriveTimer = 0;
        this.hasUsedEffectThisParry = false;
        this.inOverdrive = false;
        this.parryMilestones = [];
        this.currentParryMilestone = -1;
        this.DefaultMaxParryResource = 200;
        this.DefaultResourceGainOnParryBase = 10;
        this.DefaultOverdriveDurationBonus = 0;
        this.DefaultReflectDamageBonusMultiplier = 1.0;
        this.DefaultOsmoticForce = 100;
        this.DefaultOverdrivenForce = 100;
        this._milestoneMaxResource = 0;
        this._milestoneGainBonus = 0;
        this._milestoneOverdriveDur = 0;
    }

    get ResourceGainOnParry() {
        return this.ResourceGainOnParryBase + this.ResourceGainOnParryBonus + this._milestoneGainBonus;
    }

    get EffectiveMaxResource() {
        return this.MaxParryResource + this._milestoneMaxResource + this.ParryResourceBonus;
    }

    EnsureParryMilestones() {
        if (this.parryMilestones.length > 0) return;
        const raw = [
           // [hito,  mRecurso, aumento,DurSobrCrga, reprslia, Osmsis, ForSobrCrga ]
            [10, 35, 3, 20, 0.3, 125, 110],
            [50, 50, 5, 30, 0.5, 150, 125],
            [100, 100, 10, 60, 1.0, 175, 145],
            [250, 150, 15, 120, 1.5, 200, 165],
            [500, 200, 20, 180, 2.5, 250, 185],
            [1000, 250, 25, 240, 3.5, 500, 205],
            [1600, 500, 30, 300, 4.5, 600, 225],
            [2500, 1000, 35, 360, 6.0, 800, 250],
            [4000, 2000, 40, 420, 8.0, 1000, 275],
            [6000, 3000, 45, 450, 8.75, 1100, 300],
            [8000, 5000, 55, 480, 10.0, 1200, 330],
            [11000, 7500, 65, 510, 12.5, 1400, 365],
            [16000, 10000, 75, 540, 15.0, 1600, 405],
            [22500, 15000, 90, 600, 18.0, 1900, 450],
            [35000, 20000, 105, 660, 22.0, 2200, 500],
            [55000, 30000, 120, 720, 25.0, 2500, 560],
            [80000, 40000, 135, 780, 30.0, 3000, 630],
            [125000, 50000, 150, 840, 35.0, 3500, 710],
            [175000, 75000, 170, 900, 40.0, 4000, 800],
            [250000, 100000, 190, 960, 50.0, 5000, 890],
            [350000, 150000, 210, 1020, 60.0, 6000, 990]
        ];
        this.parryMilestones = raw.map(r => ({
            threshold: r[0], maxResourceBonus: r[1], gainBonus: r[2],
            overdriveDurBonus: r[3], reflectBonus: r[4],
            DreamOsmoticForce: r[5], DreamOverdrivenForce: r[6]
        }));
    }

    GetDreamParry() {
        return globalThis.UnboundReverie?._activeDreamParry?.[this.Player.whoAmI] || null;
    }

    OnEnterWorld() {
        this.EnsureParryMilestones();
        this.RecalculateMilestoneBonuses();
        if (this.ParryResource > this.EffectiveMaxResource) {
            this.ParryResource = this.EffectiveMaxResource;
        }
    }

    GetReflectDamageBonus() {
        this.EnsureParryMilestones();
        const mult = this.currentParryMilestone < 0
            ? this.DefaultReflectDamageBonusMultiplier
            : this.DefaultReflectDamageBonusMultiplier + this.parryMilestones[this.currentParryMilestone].reflectBonus;
        return Math.floor(mult);
    }

    OnEnterParry() {
        this.hasUsedEffectThisParry = false;
    }

    OnParrySuccess() {
        if (!this.hasUsedEffectThisParry) {
            this.GainParryResource();
            this.hasUsedEffectThisParry = true;
        }
    }

    ShowText(rect, color, text, dramatic) {
        const CT = typeof CombatText !== "undefined" ? CombatText : Terraria.CombatText;
        const fn = "NewText(Rectangle location, Color color, string text, bool dramatic, bool dot)";
        CT[fn](rect, color, text, dramatic, false);
    }

    ChatMsg(text, color) {
    const M = typeof Main !== "undefined" ? Main : Terraria.Main;
    M["NewText(string newText, Color color, bool onlyCurrentPlayer)"](text, color, false);
    }


  GiveBuff(player, id, time) {
    player["AddBuff(int type, int time, bool fromNetPvP)"](id, time, false);
      }
    

    GainParryResource() {
        this.EnsureParryMilestones();
        const maxRes = this.EffectiveMaxResource;
        const gain = this.ResourceGainOnParry;
        this.ParryResource = Math.min(this.ParryResource + gain, maxRes);
        this.ShowText(this.Player.getRect(), Color.MediumPurple, `+${gain} Charge (${this.ParryResource}/${maxRes})`, false);
    }

    ResetEffects() {
        this.ResourceGainOnParryBonus = 0;
        this.ParryResourceBonus = 0;
        this.MaxParryResource = this.DefaultMaxParryResource;
        if (!this.inOverdrive) this.damageBuff = 1.0;
        this.OverdriveDurationBonus = 0;
        this.OverdriveDurationBonusPerTier = 5;
    }

    PostUpdate() {
        globalThis.UnboundReverie = globalThis.UnboundReverie || {};
        globalThis.UnboundReverie._activeDreamParryCharge = globalThis.UnboundReverie._activeDreamParryCharge || {};
        globalThis.UnboundReverie._activeDreamParryCharge[this.Player.whoAmI] = this;

        this.EnsureParryMilestones();
        const dp = this.GetDreamParry();
        const p = this.Player;

        if (dp && dp.parryActive && !this.hasUsedEffectThisParry) {
            const osmCost = Math.max(0, this.DreamOsmosisCostBase - this.DreamOsmosisDiscount);
            const ovdCost = Math.max(0, this.DreamOverdriveCostBase - this.DreamOverdriveDiscount);

            if (this.ParryResource >= osmCost && p.statLife <= p.statLifeMax2 / 2) {
                this.osmosisCount++;
                this.ActivateOsmosis();
            } else if (this.ParryResource >= ovdCost && p.statLife > p.statLifeMax2 / 2) {
                this.overdriveCount++;
                this.ActivateOverdrive();
            }
        }

        if (this.inOverdrive) {
            this.overdriveTimer--;
            if (this.overdriveTimer <= 0) {
                this.inOverdrive = false;
                this.damageBuff = 1.0;
            }
        }
        if (this.inOverdrive) {
            this.overdriveTimer--;
            if (this.overdriveTimer <= 0) {
                this.inOverdrive = false;
                this.damageBuff = 1.0;
            } else if (this.damageBuff > 1.0) {
                // Aplica el multiplicador a todas las clases de daño de Terraria 1.4.4
            }
        }

        this.CheckParryMilestones();
    }
    
        PostUpdateEquips() {
        if (this.inOverdrive && this.damageBuff > 1.0) {
            const p = this.Player;
            const bonus = this.damageBuff - 1.0;
            p.meleeDamage += bonus;
            p.rangedDamage += bonus;
            p.magicDamage += bonus;
            p.minionDamage += bonus;
        }
    }


    CheckParryMilestones() {
        this.EnsureParryMilestones();
        const dp = this.GetDreamParry();
        if (dp) this.parryCount = dp.parryCount;

        let idx = -1;
        for (let i = this.parryMilestones.length - 1; i >= 0; i--) {
            if (this.parryCount >= this.parryMilestones[i].threshold) {
                idx = i;
                break;
            }
        }

        if (idx > this.currentParryMilestone) {
            this.currentParryMilestone = idx;
            this.RecalculateMilestoneBonuses();
            this.ShowText(this.Player.getRect(), Color.LightBlue, `Parry Milestone ${idx + 1}!`, true);
            this.ChatMsg(`Parry milestone ${idx + 1} reached!`, Color.LightBlue);
        }
    }

    RecalculateMilestoneBonuses() {
        this.EnsureParryMilestones();
        this._milestoneMaxResource = 0;
        this._milestoneGainBonus = 0;
        this._milestoneOverdriveDur = 0;
        this.DreamOsmoticForce = this.DefaultOsmoticForce;
        this.DreamOverdrivenForce = this.DefaultOverdrivenForce;

        for (let i = 0; i <= this.currentParryMilestone && i < this.parryMilestones.length; i++) {
            const m = this.parryMilestones[i];
            this._milestoneMaxResource += m.maxResourceBonus;
            this._milestoneGainBonus += m.gainBonus;
            this._milestoneOverdriveDur += m.overdriveDurBonus;
            this.DreamOsmoticForce = m.DreamOsmoticForce;
            this.DreamOverdrivenForce = m.DreamOverdrivenForce;
        }

        if (this.ParryResource > this.EffectiveMaxResource) {
            this.ParryResource = this.EffectiveMaxResource;
        }
    }

    ActivateOsmosis() {
        this.hasUsedEffectThisParry = true;
        const p = this.Player;
        const cost = Math.max(0, this.DreamOsmosisCostBase - this.DreamOsmosisDiscount);
        this.ParryResource = Math.max(0, this.ParryResource - cost);

        this.ShowText(p.getRect(), Color.SkyBlue, "Dream Osmosis!", true);
        this.GiveBuff(p, 2, 72000);
        this.GiveBuff(p, 58, 72000);

        const ratio = (this.OsmoticForce + (this.DreamOsmoticForce - 100)) / 100.0;
        const healLife = Math.floor(0.3 * p.statLifeMax2 * ratio);
        const healMana = Math.floor(0.5 * p.statManaMax2 * ratio);

        if (healLife > 0) {
            p.statLife = Math.min(p.statLife + healLife, p.statLifeMax2);
            p.HealEffect(healLife, true);
        }
        if (healMana > 0) {
            p.statMana = Math.min(p.statMana + healMana, p.statManaMax2);
            p.ManaEffect(healMana);
        }
    }

    ActivateOverdrive() {
        this.hasUsedEffectThisParry = true;
        const p = this.Player;
        const cost = Math.max(0, this.DreamOverdriveCostBase - this.DreamOverdriveDiscount);
        this.ParryResource = Math.max(0, this.ParryResource - cost);

        this.inOverdrive = true;
        const mBonus = this.currentParryMilestone >= 0 ? this.parryMilestones[this.currentParryMilestone].overdriveDurBonus : 0;
        const dp = this.GetDreamParry();
        this.parryCount = dp ? dp.parryCount : this.parryCount;

        const durPerCount = Math.floor(this.parryCount / 100) * this.OverdriveDurationBonusPerTier;
      this.overdriveTimer = this.BaseOverdriveDuration + durPerCount + this.OverdriveDurationBonus + this._milestoneOverdriveDur + mBonus;
        this.GiveBuff(p, 7, 36000);
        this.GiveBuff(p, 6, 36000);
        this.GiveBuff(p, 115, 36000);
        this.GiveBuff(p, 117, 36000);
        this.damageBuff = (this.OverdrivenForce + this.DreamOverdrivenForce) / 100.0;
        const tier = this  .currentParryMilestone + 1;
        this.ShowText(p.getRect(), Color.OrangeRed, `Dream Overdrive! T${tier}`, true);
        this.ChatMsg(`Overdrive! Damage +${(this.damageBuff * 10.0).toFixed(2)}% for ${(this.overdriveTimer / 60).toFixed(1)}s`, Color.OrangeRed);
      }
      
    
      SaveData(tag) {
    tag.Set("ParryResource", this.ParryResource);
    tag.Set("currentParryMilestone", this.currentParryMilestone);
    tag.Set("osmosisCount", this.osmosisCount);
    tag.Set("overdriveCount", this.overdriveCount);
    tag.Set("damageBuff", this.damageBuff);
    tag.Set("overdriveTimer", this.overdriveTimer);
    tag.Set("inOverdrive", this.inOverdrive);
    }
      LoadData(tag) {
    this.EnsureParryMilestones();
    if (tag.ContainsKey("ParryResource")) this.ParryResource = tag.GetInt("ParryResource");
    if (tag.ContainsKey("currentParryMilestone")) this.currentParryMilestone = tag.GetInt("currentParryMilestone");
    if (tag.ContainsKey("osmosisCount")) this.osmosisCount = tag.GetInt("osmosisCount");
    if (tag.ContainsKey("overdriveCount")) this.overdriveCount = tag.GetInt("overdriveCount");
    if (tag.ContainsKey("damageBuff")) this.damageBuff = tag.GetFloat("damageBuff");
    if (tag.ContainsKey("overdriveTimer")) this.overdriveTimer = tag.GetInt("overdriveTimer");
    if (tag.ContainsKey("inOverdrive")) this.inOverdrive = tag.GetBool("inOverdrive");
    this.RecalculateMilestoneBonuses();
    }
  }
    globalThis.UnboundReverie = globalThis.UnboundReverie || {};
    globalThis.UnboundReverie.DreamParryCharge = DreamParryCharge;