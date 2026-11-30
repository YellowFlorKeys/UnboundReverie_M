export class AuraSparkRuby extends ModItem {
    // Atributos de mejora estáticos
    static jumpSpeedUp = 3;
    static runSlowdownUp = 0.9;
    static moveSpeedUp = 5.7;
    static pickRateDown = 75.0;
    static lifeRegenUp = 4;
    static manaRegenUp = 4;
    static tileSpeedMulti = 2;

    static reveriePercentDamageUp = 5.0;
    static reveriePercentAttackSpeedUp = 5.0;
    static reveriePercentCritChanceUp = 9.0;
    static genericPercentAttackSpeedUp = 50.0;

    static reverieMaxUp = 1000;
    static reverieRegenUp = 2;

    static get TooltipValues() {
        return [
            this.jumpSpeedUp,
            this.runSlowdownUp,
            this.moveSpeedUp,
            this.pickRateDown,
            this.lifeRegenUp,
            this.manaRegenUp,
            this.tileSpeedMulti,
            this.reveriePercentDamageUp,
            this.reveriePercentAttackSpeedUp,
            this.reveriePercentCritChanceUp,
            this.genericPercentAttackSpeedUp,
            this.reverieMaxUp,
            this.reverieRegenUp
        ];
    }

    get Tooltip() {
        return super.Tooltip.WithFormatArgs(...AuraSparkRuby.TooltipValues);
    }

    SetDefaults() {
        const Item = this.Item;
        Item.width = 24;
        Item.height = 32;
        Item.value = 1000;
        Item.rare = 1; // ItemRarityID.Blue
        Item.accessory = true;

        Item.defense = 1;
        // Item.masterOnly = true;
    }

    UpdateAccessory(item, player, hideVisual) {
        const PlayerClass = typeof Player !== "undefined" ? Player : Terraria.Player;

        // Estadísticas de movimiento y minería
        PlayerClass.jumpSpeed += AuraSparkRuby.jumpSpeedUp;
        player.runSlowdown += AuraSparkRuby.runSlowdownUp;
        player.moveSpeed += AuraSparkRuby.moveSpeedUp;
        player.pickSpeed -= AuraSparkRuby.pickRateDown / 100.0;

        // Regeneración y construcción
        player.lifeRegen += AuraSparkRuby.lifeRegenUp;
        player.manaRegen += AuraSparkRuby.manaRegenUp;
        player.tileSpeed *= AuraSparkRuby.tileSpeedMulti;
        player.autoReuseAllWeapons = true;

        // Velocidad de ataque genérica usando el objeto global DamageClass de Bunny
        const DmgClass = typeof DamageClass !== "undefined" ? DamageClass.Generic : Terraria.ModLoader.DamageClass.Generic;
        const genericAtkSpeed = player.GetAttackSpeed(DmgClass);
        
        // En Bunny, GetAttackSpeed devuelve un wrapper con .Value o un número
        if (genericAtkSpeed !== null && typeof genericAtkSpeed === "object" && "Value" in genericAtkSpeed) {
            genericAtkSpeed.Value += AuraSparkRuby.genericPercentAttackSpeedUp / 100.0;
        }

        // Inmunidad a Confused (BuffID.Confused = 31)
        player.buffImmune[31] = true;
    }


        /* =====================================================================
         * RECURSO ENSUEÑO (Reverie) - Descomentar cuando ReverieDamageClass 
         * y ReveriePlayer estén implementados
         * =====================================================================
        
        const ReverieDmg = globalThis.UnboundReverie?.ReverieDamageClass;
        if (ReverieDmg) {
            const dmgMod = player.GetDamage(ReverieDmg);
            if (dmgMod && typeof dmgMod.Base !== "undefined") {
                dmgMod.Base += AuraSparkRuby.reveriePercentDamageUp / 100.0;
            }

            const revAtkSpeed = player.GetAttackSpeed(ReverieDmg);
            if (revAtkSpeed && typeof revAtkSpeed.Value !== "undefined") {
                revAtkSpeed.Value += AuraSparkRuby.reveriePercentAttackSpeedUp / 100.0;
            }

            const critMod = player.GetCritChance(ReverieDmg);
            if (critMod && typeof critMod.Value !== "undefined") {
                critMod.Value += AuraSparkRuby.reveriePercentCritChanceUp;
            }
        }

        const ReveriePlayerClass = globalThis.UnboundReverie?.ReveriePlayer;
        if (ReveriePlayerClass) {
            const modPlayer = player.GetModPlayer(ReveriePlayerClass);
            if (modPlayer) {
                modPlayer.MaxReverie2 += AuraSparkRuby.reverieMaxUp;
                modPlayer.ReverieRegen += AuraSparkRuby.reverieRegenUp;
            }
        }
        }
        */
    

    AddRecipes() {
        const recipe = this.CreateRecipe();
        recipe.AddIngredient(2, 9); // ItemID.DirtBlock = 2
        recipe.AddTile(18);         // TileID.WorkBenches = 18
        recipe.Register();
    }
}

globalThis.UnboundReverie = globalThis.UnboundReverie || {};
globalThis.UnboundReverie.AuraSparkRuby = AuraSparkRuby;
