export class NukeAura extends ModItem {
    SetDefaults() {
        this.Item.width = 24;
        this.Item.height = 32;
        this.Item.value = 30000;
        this.Item.rare = ItemRarityID.Orange;
        this.Item.accessory = true;

        this.Item.defense = 9;
        //this.Item.masterOnly = true;
    }

    UpdateAccessory(item, player, hideVisual) {
        const P = typeof Player !== "undefined" ? Player : Terraria.Player;

        // Movilidad y minería
        P.jumpSpeed += 12;
        P.jumpHeight += 30;
        player.runSlowdown += 0.65;
        player.moveSpeed += 6.2;
        player.pickSpeed -= 0.90;
        player.tileSpeed *= 2;

        // Vida, maná, regeneración y reducción de daño
        // (Corregido el cruce de variables que había en C# entre lifeMaxUp y manaRegenCountUp)
        player.lifeRegen += 8;
        player.lifeRegenCount += 90;
        player.lifeRegenTime *= 2.5;
        player.manaRegen += 15;
        player.manaRegenCount += 135;
        player.statLifeMax2 += 100;
        player.statManaMax2 += 100;
        player.endurance += 0.10;

        // Auto-disparo global e inmunidad
        player.autoReuseAllWeapons = true;
        player.buffImmune[Terraria.ID.BuffID.Confused] = true;

        // Bonificaciones de combate (Reverie + Genérico: +25% daño, +45% crítico, +85% vel. ataque)
        player.meleeDamage += 0.25;
        player.rangedDamage += 0.25;
        player.magicDamage += 0.25;
        player.minionDamage += 0.25;

        player.meleeCrit += 45;
        player.rangedCrit += 45;
        player.magicCrit += 45;

        player.meleeSpeed += 0.85;

      // Velocidad de ataque genérica usando el objeto global DamageClass de Bunny
        const DmgClass = typeof DamageClass !== "undefined" ? DamageClass.Generic : Terraria.ModLoader.DamageClass.Generic;
        const genericAtkSpeed = player.GetAttackSpeed(DmgClass);
        
        // En Bunny, GetAttackSpeed devuelve un wrapper con .Value o un número
        if (genericAtkSpeed !== null && typeof genericAtkSpeed === "object" && "Value" in genericAtkSpeed) {
            genericAtkSpeed.Value += 0.70;
        }
      
        // Conexión con ReveriePlayer
        const revPlayer = globalThis.UnboundReverie?._activeReveriePlayer?.[player.whoAmI];
        if (revPlayer) {
            revPlayer.MaxReverie2 += 30000;
            revPlayer.ReverieRegen += 75;
        }
    }

    AddRecipes() {
        // Receta 1: Reliquia del Devoramundos (Maestro) + MetalPowerAura
        const recipe1 = this.CreateRecipe()
            .AddIngredient(Terraria.ID.ItemID.EaterofWorldsMasterTrophy, 1)
            .AddTile(Terraria.ID.TileID.Anvils);

        if (typeof MetalPowerAura !== "undefined") {
            recipe1.AddIngredient(MetalPowerAura, 1);
        } else if (this.Mod && typeof this.Mod.Find === "function") {
            try { recipe1.AddIngredient(this.Mod.Find("MetalPowerAura").Type, 1); } catch (e) {}
        }
        recipe1.Register();

        // Receta 2: Reliquia del Cerebro de Cthulhu (Maestro) + MetalPowerAura
        const recipe2 = this.CreateRecipe()
            .AddIngredient(Terraria.ID.ItemID.BrainofCthulhuMasterTrophy, 1)
            .AddTile(Terraria.ID.TileID.Anvils);

        if (typeof MetalPowerAura !== "undefined") {
            recipe2.AddIngredient(MetalPowerAura, 1);
        } else if (this.Mod && typeof this.Mod.Find === "function") {
            try { recipe2.AddIngredient(this.Mod.Find("MetalPowerAura").Type, 1); } catch (e) {}
        }
        recipe2.Register();
    }
}
