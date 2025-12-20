game.HUD = game.HUD || {};

game.HUD.Container = me.Container.extend({
    init: function () {
        this._super(me.Container, 'init');
        // persistent across level change
        this.isPersistent = true;

        // non collidable
        this.collidable = false;

        // make sure our object is always draw first
        this.z = Infinity;

        // give a name
        this.name = "HUD";

        // add our child score object at the top left corner
        this.addChild(new game.HUD.ScoreItem(5, 5));
    }
});


game.HUD.ScoreItem = me.Renderable.extend({
    init: function (x, y) {
        this._super(me.Renderable, "init", [x, y, 10, 10]);

        // local copy of the global score
        this.stepsFont = new me.Font('gamefont', 80, '#fff', 'center');

        // make sure we use screen coordinates
        this.floating = true;
    },

    draw: function (renderer) {
        if (game.data.start && me.state.isCurrent(me.state.PLAY))
            this.stepsFont.draw(renderer, game.data.steps, me.game.viewport.width / 2, 10);
    }

});

var BackgroundLayer = me.Renderable.extend({
    init: function (image, z, speed) {
        this._super(me.Renderable, 'init', [0, 0, me.game.viewport.width, me.game.viewport.height]);
        this.z = z;
        this.floating = true;
        this.alwaysUpdate = true;
        // Tốc độ chậm hơn 10 lần so với ground (ground = -4, background = -0.4)
        this.scrollSpeed = -0.4;
        this.scrollX = 0;
        this.baseImageName = image; // Store base name like "bg"
        this.bgImage = me.loader.getImage(game.getThemedAsset(this.baseImageName));
        this.flashAlpha = 0; // For transition flash effect
        this.lastTheme = game.data.currentTheme;
    },

    update: function (dt) {
        if (me.input.isKeyPressed('mute')) {
            game.data.muted = !game.data.muted;
            if (game.data.muted) {
                me.audio.disable();
            } else {
                me.audio.enable();
            }
        }

        // Check if theme changed
        if (this.lastTheme !== game.data.currentTheme) {
            this.bgImage = me.loader.getImage(game.getThemedAsset(this.baseImageName));
            this.lastTheme = game.data.currentTheme;
        }

        // Auto mode: check for theme transition at score 10
        if (game.data.themeMode === 'auto' &&
            game.data.start &&
            !game.data.themeTransitioned &&
            game.data.steps >= 10) {

            // Trigger theme transition
            game.data.themeTransitioned = true;
            game.switchTheme('auto');

            // Trigger flash effect
            this.flashAlpha = 1.0;
            this.bgImage = me.loader.getImage(game.getThemedAsset(this.baseImageName));
        }

        // Fade out flash effect
        if (this.flashAlpha > 0) {
            this.flashAlpha -= dt / 300; // Fade out over 300ms
            if (this.flashAlpha < 0) this.flashAlpha = 0;
        }

        // Di chuyển background khi game bắt đầu
        if (game.data.start) {
            this.scrollX += this.scrollSpeed;
            // Loop khi background đi hết màn hình
            var bgWidth = this.bgImage.width;
            if (this.scrollX <= -bgWidth) {
                this.scrollX = 0;
            }
        }

        return true;
    },

    draw: function (renderer) {
        var viewportWidth = me.game.viewport.width;
        var viewportHeight = me.game.viewport.height;
        var bgWidth = this.bgImage.width;
        var bgHeight = this.bgImage.height;

        // Scale để fill height
        var scale = viewportHeight / bgHeight;
        var scaledWidth = bgWidth * scale;

        // Vẽ background đầu tiên
        renderer.drawImage(
            this.bgImage,
            this.scrollX, 0,
            scaledWidth, viewportHeight
        );

        // Vẽ background thứ 2 (và thứ 3 nếu cần) để tạo hiệu ứng loop liền mạch
        renderer.drawImage(
            this.bgImage,
            this.scrollX + scaledWidth, 0,
            scaledWidth, viewportHeight
        );

        // Nếu viewport rất rộng, vẽ thêm background thứ 3
        if (viewportWidth > scaledWidth * 2) {
            renderer.drawImage(
                this.bgImage,
                this.scrollX + scaledWidth * 2, 0,
                scaledWidth, viewportHeight
            );
        }

        // Draw flash effect if active
        if (this.flashAlpha > 0) {
            renderer.setColor('rgba(255, 255, 255, ' + this.flashAlpha + ')');
            renderer.fillRect(0, 0, viewportWidth, viewportHeight);
        }
    }
});

