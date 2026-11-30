export class HitboxSystem extends ModSystem {
    static enabled = false;

    PostUpdateInput() {
        const sys = globalThis.UnboundReverie?.TouchButtons;
        if (sys && sys.ShowHitbox && sys.ShowHitbox.JustPressed) {
            HitboxSystem.enabled = !HitboxSystem.enabled;
        }
    }

    PostDrawTiles() {
        if (!HitboxSystem.enabled) return;

        const Main = Terraria.Main;
        const TextureAssets = Terraria.GameContent.TextureAssets;
        const spriteBatch = Main.spriteBatch;
        const pixel = TextureAssets.MagicPixel.Value;

        spriteBatch.Begin(
            Microsoft.Xna.Framework.Graphics.SpriteSortMode.Deferred,
            Microsoft.Xna.Framework.Graphics.BlendState.AlphaBlend,
            Main.DefaultSamplerState,
            null,
            null,
            null,
            Main.GameViewMatrix.TransformationMatrix
        );

        // Dibujar hitbox del jugador local
        const player = Main.LocalPlayer;
        if (player && player.active) {
            this.DrawBox(spriteBatch, pixel, player.Hitbox, Color.LimeGreen);
        }

        // Dibujar hitboxes de NPCs activos
        for (let i = 0; i < Main.maxNPCs; i++) {
            const npc = Main.npc[i];
            if (npc && npc.active) {
                this.DrawBox(spriteBatch, pixel, npc.Hitbox, Color.Red);
            }
        }

        // Dibujar hitboxes de Proyectiles activos
        for (let i = 0; i < Main.maxProjectiles; i++) {
            const proj = Main.projectile[i];
            if (proj && proj.active) {
                this.DrawBox(spriteBatch, pixel, proj.Hitbox, Color.Cyan);
            }
        }

        spriteBatch.End();
    }

    DrawBox(spriteBatch, pixel, hitbox, color) {
        const screenPos = Terraria.Main.screenPosition;
        const x = Math.floor(hitbox.X - screenPos.X);
        const y = Math.floor(hitbox.Y - screenPos.Y);
        const w = hitbox.Width;
        const h = hitbox.Height;
        const border = 2;

        // Fondo semitransparente
        spriteBatch.Draw(pixel, new Microsoft.Xna.Framework.Rectangle(x, y, w, h), color.Multiply(0.25));

        // Bordes
        spriteBatch.Draw(pixel, new Microsoft.Xna.Framework.Rectangle(x, y, w, border), color);
        spriteBatch.Draw(pixel, new Microsoft.Xna.Framework.Rectangle(x, y + h - border, w, border), color);
        spriteBatch.Draw(pixel, new Microsoft.Xna.Framework.Rectangle(x, y, border, h), color);
        spriteBatch.Draw(pixel, new Microsoft.Xna.Framework.Rectangle(x + w - border, y, border, h), color);
    }
}
