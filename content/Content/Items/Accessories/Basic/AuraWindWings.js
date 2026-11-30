export class AuraWindWings extends ModItem {
    // Atributos comunes de alas (sin números mágicos)
    static flyTime = 5;
    static flySpeed = 7.5;
    static accelerationMulti = 2.5;

    // Atributos de mejora
    static reverieMaxUp = 15000;
    static reverieRegenUp = 15;
    static gravityMultiPercent = 240;
    static runSlowdownUp = 6;
    static runAccelerationUp = 4;

    // Velocidades verticales
    static fallGlideSpeed = 0.66;
    static riseSpeed = 0.77;
    static maxCanAscendMult = 1.4;
    static maxAscentMult = 2.1;
    static constantAscendVal = 1.05;

    static GetFormattedTooltip() {
        return (
            `Permite volar durante ${AuraWindWings.flyTime}s (Vel: ${AuraWindWings.flySpeed}, Acel: ${AuraWindWings.accelerationMulti}x)\n` +
            `+${AuraWindWings.reverieMaxUp} Reverie máximo y +${AuraWindWings.reverieRegenUp} regeneración de Reverie\n` +
            `Gravedad al ${AuraWindWings.gravityMultiPercent}% y +${AuraWindWings.runSlowdownUp} desaceleración al correr`
        );
    }

        SetStaticDefaults() {
        const WingSets = Terraria?.ID?.ArmorIDs?.Wing?.Sets;
        const WingStatsType = Terraria?.DataStructures?.WingStats;
        const slot = this.Item.wingSlot;

        if (WingSets && WingStatsType && slot > 0) {
            WingSets.Stats[slot] = WingStatsType.new(
                AuraWindWings.flyTime * 60,
                AuraWindWings.flySpeed,
                AuraWindWings.accelerationMulti,
                true,
                -1,
                1
            );
        }
    }


    SetDefaults() {
        this.Item.width = 22;
        this.Item.height = 20;
        this.Item.value = Terraria.Item.buyPrice(0, 0, 90, 0); // 9000 cobre = 90 plata
        this.Item.rare = ItemRarityID.Green;
        this.Item.accessory = true;
       // this.Item.masterOnly = true;

        // Asegura que funcione como alas incluso antes de vincular sprites de vuelo
        this.Item.wingSlot = this.Item.wingSlot || 1;
    }

    VerticalWingSpeeds(player, ascentWhenFalling, ascentWhenRising, maxCanAscendMultiplier, maxAscentMultiplier, constantAscend) {
        if (ascentWhenFalling && typeof ascentWhenFalling.value === "number") {
            ascentWhenFalling.value = AuraWindWings.fallGlideSpeed;
            ascentWhenRising.value = AuraWindWings.riseSpeed;
            maxCanAscendMultiplier.value = AuraWindWings.maxCanAscendMult;
            maxAscentMultiplier.value = AuraWindWings.maxAscentMult;
            constantAscend.value = AuraWindWings.constantAscendVal;
        }
    }

    HorizontalWingSpeeds(item, player, speed, acceleration) {
        player.runSlowdown += AuraWindWings.runSlowdownUp;
        if (acceleration && typeof acceleration.value === "number") {
            acceleration.value += AuraWindWings.runAccelerationUp;
        }
    }

    UpdateAccessory(player, hideVisual) {
        // Respaldo directo de tiempo de vuelo y velocidad por si wingSlot usa el slot base
        player.wingTimeMax = Math.max(player.wingTimeMax, AuraWindWings.flyTime * 60);
        player.gravity *= AuraWindWings.gravityMultiPercent / 100.0;

        const revPlayer = globalThis.UnboundReverie?._activeReveriePlayer?.[player.whoAmI];
        if (revPlayer) {
            revPlayer.MaxReverie2 += AuraWindWings.reverieMaxUp;
            revPlayer.ReverieRegen += AuraWindWings.reverieRegenUp;
        }
    }

    AddRecipes() {
        this.CreateRecipe()
            .AddIngredient(Terraria.ID.ItemID.EyeofCthulhuMasterTrophy, 1)
            .AddIngredient(Terraria.ID.ItemID.Cloud, 1)
            .AddIngredient(Terraria.ID.ItemID.RainCloud, 1)
            .AddIngredient(Terraria.ID.ItemID.Feather, 1)
            .AddTile(Terraria.ID.TileID.WorkBenches)
            .Register();
    }
}
