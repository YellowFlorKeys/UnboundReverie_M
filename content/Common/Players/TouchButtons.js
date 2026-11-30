export class TouchButtonSystem extends ModSystem {
    static ParryHit = null;
    static ShowHitbox = null;

    Load() {
        TouchButtonSystem.ParryHit = TouchButtonLoader.RegisterButton(this.Mod, "ParryHit", {
            label: "Parry Hit",
            icon: () => ModContent.Request("Terraria/Images/Item_938") // Paladin's Shield
        });

        TouchButtonSystem.ShowHitbox = TouchButtonLoader.RegisterButton(this.Mod, "ShowHitbox", {
            label: "Show Hitbox",
            icon: () => ModContent.Request("Terraria/Images/Item_3004") // Ultrabright Torch
        });
    }

    Unload() {
        TouchButtonSystem.ParryHit = null;
        TouchButtonSystem.ShowHitbox = null;
    }
}

globalThis.UnboundReverie = globalThis.UnboundReverie || {};
globalThis.UnboundReverie.TouchButtons = TouchButtonSystem;
