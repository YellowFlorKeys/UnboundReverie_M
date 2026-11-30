export class DreamParry extends ModPlayer {
    constructor() {
        super();
        this.BaseParryDuration = 135;
        this.BaseParryCooldown = 15;
        this.ParryDurationBonus = 0;
        this.ParryCooldownBonus = 0;
        this.ReflectDamageBonus = 0;

        this.parryActive = false;
        this.parryTimer = 0;
        this.parryCooldownTimer = 0;
        this.parryCount = 0;
    }

    get ReflectDamage() {
        return this.Player.statDefense + this.ReflectDamageBonus;
    }

    ProcessTriggers(player, triggersSet) {
        const sys = globalThis.UnboundReverie?.TouchButtons;
        if (sys && sys.ParryHit && sys.ParryHit.JustPressed && !this.parryActive && this.parryCooldownTimer <= 0) {
            this.PlayParrySound();
            this.parryActive = true;
            this.parryTimer = this.BaseParryDuration + this.ParryDurationBonus;
            
            const charge = globalThis.UnboundReverie?._activeDreamParryCharge?.[this.Player.whoAmI];
      if (charge) 
      {
         charge.OnEnterParry();
      }
     }
    }

    PlayParrySound() {
        try {
            if (typeof SoundEngine !== "undefined" && SoundEngine.PlaySound) {
                SoundEngine.PlaySound(SoundID.Item35, this.Player.position);
            } else if (typeof Terraria !== "undefined" && Terraria.Audio?.SoundEngine) {
                Terraria.Audio.SoundEngine.PlaySound(SoundID.Item35, this.Player.position);
            }
        } catch (e) {
            // Evita interrumpir el parry si el canal de audio falla
        }
    }

    PostUpdate() {
      globalThis.UnboundReverie = globalThis.UnboundReverie || {};
      globalThis.UnboundReverie._activeDreamParry = globalThis.UnboundReverie._activeDreamParry || {};
      globalThis.UnboundReverie._activeDreamParry[this.Player.whoAmI] = this;

        if (this.parryActive) {
            this.SpawnParryDust();
            this.parryTimer--;
            if (this.parryTimer <= 0) {
                this.parryActive = false;
                this.parryCooldownTimer = Math.max(1, this.BaseParryCooldown + this.ParryCooldownBonus);
            }
        } else if (this.parryCooldownTimer > 0) {
            this.SpawnCooldownDust();
            this.parryCooldownTimer--;
        }
    }

    SpawnParryDust() {
        const MainClass = typeof Main !== "undefined" ? Main : Terraria.Main;
        const DustClass = typeof Dust !== "undefined" ? Dust : Terraria.Dust;
        const player = this.Player;

        for (let i = 0; i < 2; i++) {
            const dustIndex = DustClass.NewDust(
                player.position,
                player.width,
                player.height,
                242, // DustID.PinkTorch
                0, 0,
                100,
                Color.White,
                1.3
            );
            const dust = MainClass.dust[dustIndex];
            if (dust) {
                dust.noGravity = true;
                // Modificamos X e Y directamente para evitar errores de sobrecarga en Vector2.Multiply
                dust.velocity.X *= 0.3;
                dust.velocity.Y *= 0.3;
            }
        }
    }

    SpawnCooldownDust() {
        if (this.parryCooldownTimer % 3 !== 0) return;

        const MainClass = typeof Main !== "undefined" ? Main : Terraria.Main;
        const DustClass = typeof Dust !== "undefined" ? Dust : Terraria.Dust;
        const player = this.Player;

        const dustIndex = DustClass.NewDust(
            player.position,
            player.width,
            player.height,
            245, // DustID
            0, 0,
            150,
            Color.Gray,
            1.3
        );
        const dust = MainClass.dust[dustIndex];
        if (dust) {
            dust.noGravity = false;
            dust.velocity.X *= 0.35;
            dust.velocity.Y *= 0.35;
        }
    }

        ModifyHitByNPC(player, npc, modifiers) {
        if (!this.parryActive) return;

        this.parryCount++;
        const charge = globalThis.UnboundReverie?._activeDreamParryCharge?.[this.Player.whoAmI];
          if (charge) {charge.OnParrySuccess();  }
        modifiers.Cancel();
        modifiers.Knockback.Scale(0);

        const softCap = Math.floor(npc.lifeMax / 100);
        const excedente = Math.abs(Math.floor(this.ReflectDamage * 60) - softCap);
        const excedenteRegulado = excedente > 0 ? Math.floor(Math.sqrt(excedente)) : 0;
        const reflectDamage = Math.max(1, softCap + excedenteRegulado);

        const direction = npc.Hitbox.X > player.Hitbox.X ? 1 : -1;

        // Llamada explícita a la sobrecarga de 8 parámetros
        player["ApplyDamageToNPC(NPC npc, int damage, float knockback, int direction, bool crit, string sourceIdentifier, int sourceItemId, int sourceProjectileId)"](
            npc,
            reflectDamage,
            10.0,
            direction,
            true,
            "DreamParry",
            -1,
            -1
        );


        const CombatTextClass = typeof CombatText !== "undefined" ? CombatText : Terraria.CombatText;
        CombatTextClass["NewText(Rectangle location, Color color, string text, bool dramatic, bool dot)"](
    player.getRect(),
    Color.DeepPink,
    "Counter!",
    true,
    false
);


    }


    ModifyHitByProjectile(player, proj, modifiers) {
        if (!this.parryActive) return;

        this.parryCount++;
        const charge = globalThis.UnboundReverie?._activeDreamParryCharge?.[this.Player.whoAmI];
      if (charge) {charge.OnParrySuccess();}
        modifiers.Cancel();
        modifiers.Knockback.Scale(0);

        if (!proj.minion && proj.hostile) {
            const CombatTextClass = typeof CombatText !== "undefined" ? CombatText : Terraria.CombatText;
            CombatTextClass["NewText(Rectangle location, Color color, string text, bool dramatic, bool dot)"](
              player.getRect(),
              Color.Blue,
             "Deflect!",
             true,
             false
             );


            const MainClass = typeof Main !== "undefined" ? Main : Terraria.Main;
            let targetLifeMax = 1000;
            let bestDist = 2000;

            for (let i = 0; i < MainClass.maxNPCs; i++) {
                const n = MainClass.npc[i];
                if (n && n.active && !n.friendly && n.lifeMax > 5) {
                    const dist = Math.abs(n.Center.X - player.Center.X) + Math.abs(n.Center.Y - player.Center.Y);
                    if (dist < bestDist) {
                        bestDist = dist;
                        targetLifeMax = n.lifeMax;
                    }
                }
            }

            const softCap = Math.floor(targetLifeMax / 50);
            const excedente = Math.abs(this.ReflectDamage - softCap);
            const excedenteRegulado = excedente > 0 ? Math.floor(Math.sqrt(excedente)) : 0;
            const reflectDamage = Math.max(1, softCap + excedenteRegulado);

            proj.owner = player.whoAmI;
            proj.hostile = false;
            proj.friendly = true;
            proj.tileCollide = false;
            // También evitamos Multiply() aquí para que no falle al reflejar proyectiles
            proj.velocity.X *= -4;
            proj.velocity.Y *= -4;
            proj.damage += reflectDamage;
            proj.netUpdate = true;
        }
    }

    SaveData(tag) {
        tag.Set("parryCount", this.parryCount);
    }

    LoadData(tag) {
        if (tag.ContainsKey("parryCount")) {
            this.parryCount = tag.GetInt("parryCount");
        }
    }
}

globalThis.UnboundReverie = globalThis.UnboundReverie || {};
globalThis.UnboundReverie.DreamParry = DreamParry;
