export class MetalPowerAura extends ModItem {
    SetDefaults() {
        this.Item.width = 24;
        this.Item.height = 32;
        this.Item.value = 5000;
        this.Item.rare = ItemRarityID.Blue;
        this.Item.accessory = true;

        this.Item.defense = 4;
       // this.Item.masterOnly = true;
    }

    UpdateAccessory(item, player, hideVisual) {
        const P = typeof Player !== "undefined" ? Player : Terraria.Player;

        // Movilidad y minería
        P.jumpSpeed += 8;
        P.jumpHeight += 21;
        player.runSlowdown += 0.50;
        player.moveSpeed += 6;
        player.pickSpeed -= 0.90; // En Terraria 1.4.4, pickSpeed funciona en decimales (0.90 = -90% tiempo de picado)

        // Vida, maná y regeneración
        player.lifeRegen += 5;
        player.lifeRegenCount += 10;
        player.lifeRegenTime *= 2.0;
        player.manaRegen += 10;
        player.manaRegenCount += 90;
        player.statLifeMax2 += 50;
        player.statManaMax2 += 50;
        player.tileSpeed *= 2;

        // Auto-disparo global e inmunidad
        player.autoReuseAllWeapons = true;
        player.buffImmune[Terraria.ID.BuffID.Confused] = true;

        // Daño y velocidad de ataque (adaptado a Terraria 1.4.4 móvil)
        // Reverie: +9% daño, +10% vel. ataque, +12% crítico | Genérico: +50% vel. ataque
        player.meleeDamage += 0.09;
        player.rangedDamage += 0.09;
        player.magicDamage += 0.09;
        player.minionDamage += 0.09;

        player.meleeCrit += 12;
        player.rangedCrit += 12;
        player.magicCrit += 12;

        player.meleeSpeed += 0.60; // 10% Reverie + 50% Genérico
      
      // Velocidad de ataque genérica usando el objeto global DamageClass de Bunny
        const DmgClass = typeof DamageClass !== "undefined" ? DamageClass.Generic : Terraria.ModLoader.DamageClass.Generic;
        const genericAtkSpeed = player.GetAttackSpeed(DmgClass);
        
        // En Bunny, GetAttackSpeed devuelve un wrapper con .Value o un número
        if (genericAtkSpeed !== null && typeof genericAtkSpeed === "object" && "Value" in genericAtkSpeed) {
            genericAtkSpeed.Value += 0.60;
        }

        // Conexión con ReveriePlayer (si ya está registrado en globalThis.UnboundReverie)
        const revPlayer = globalThis.UnboundReverie?._activeReveriePlayer?.[player.whoAmI];
        if (revPlayer) {
            revPlayer.MaxReverie2 += 6000;
            revPlayer.ReverieRegen += 12;
        }
    }

        AddRecipes() {
        // Receta 1: Lingote Endemoniado + AuraSparkRuby
        const recipe1 = this.CreateRecipe()
            .AddIngredient(Terraria.ID.ItemID.DemoniteBar, 1)
            .AddTile(Terraria.ID.TileID.WorkBenches);

        if (typeof AuraSparkRuby !== "undefined") {
            recipe1.AddIngredient(AuraSparkRuby, 1);
        } else if (this.Mod && typeof this.Mod.Find === "function") {
            try { recipe1.AddIngredient(this.Mod.Find("AuraSparkRuby").Type, 1); } catch (e) {}
        }
        recipe1.Register();

        // Receta 2: Lingote Carmesí + AuraSparkRuby
        const recipe2 = this.CreateRecipe()
            .AddIngredient(Terraria.ID.ItemID.CrimtaneBar, 1)
            .AddTile(Terraria.ID.TileID.WorkBenches);

        if (typeof AuraSparkRuby !== "undefined") {
            recipe2.AddIngredient(AuraSparkRuby, 1);
        } else if (this.Mod && typeof this.Mod.Find === "function") {
            try { recipe2.AddIngredient(this.Mod.Find("AuraSparkRuby").Type, 1); } catch (e) {}
        }
        recipe2.Register();
    }

}