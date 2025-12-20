game.TitleScreen = me.ScreenObject.extend({
    init: function () {
        this._super(me.ScreenObject, 'init');
        this.font = null;
        this.ground1 = null;
        this.ground2 = null;
        this.logo = null;
    },

    onResetEvent: function () {
        me.audio.stop("theme");
        game.data.newHiScore = false;

        me.game.world.addChild(new BackgroundLayer('bg', 1));

        // Check nếu chưa có tên thì hiện modal
        var playerName = game.Player.init();
        if (!localStorage.getItem('nameEntered')) {
            var modal = new game.NameInputModal(function () {
                localStorage.setItem('nameEntered', 'true');
            });
            me.game.world.addChild(modal, 100);
        }
        me.input.bindKey(me.input.KEY.ENTER, "enter", true);
        me.input.bindKey(me.input.KEY.SPACE, "enter", true);
        me.input.bindPointer(me.input.pointer.LEFT, me.input.KEY.ENTER);

        this.handler = me.event.subscribe(me.event.KEYDOWN, function (action, keyCode, edge) {
            if (action === "enter") {
                me.state.change(me.state.PLAY);
            }
        });

        //logo
        this.logo = new me.Sprite(
            me.game.viewport.width / 2,
            me.game.viewport.height / 2 - 20,
            { image: game.getThemedAsset('logo') }
        );
        this.logo.lastTheme = game.data.currentTheme; // Track theme
        me.game.world.addChild(this.logo, 10);

        var that = this;
        var logoTween = me.pool.pull("me.Tween", this.logo.pos)
            .to({ y: me.game.viewport.height / 2 - 100 }, 1000)
            .easing(me.Tween.Easing.Exponential.InOut).start();

        this.ground1 = me.pool.pull("ground", 0, me.video.renderer.getHeight() - 96);
        this.ground2 = me.pool.pull("ground", me.video.renderer.getWidth(),
            me.video.renderer.getHeight() - 96);
        me.game.world.addChild(this.ground1, 11);
        me.game.world.addChild(this.ground2, 11);

        me.game.world.addChild(new (me.Renderable.extend({
            init: function () {
                this._super(me.Renderable, 'init', [0, 0, 100, 100]);
                this.text = me.device.touch ? 'Chạm để bắt đầu' : 'BẤM "SPACE" HOẶC CLICK CHUỘT ĐỂ BẮT ĐẦU \n\t\t\t\t\t\t\t\t\t\t\tBẤM "M" ĐỂ TẮT ÂM THANH';
                this.font = new me.Font('sans', 28, '#fff');
            },
            draw: function (renderer) {
                var measure = this.font.measureText(renderer, this.text);
                var xpos = me.game.viewport.width / 2 - measure.width / 2;
                var ypos = me.game.viewport.height / 2 + 50;
                this.font.draw(renderer, this.text, xpos, ypos);
            }
        })), 12);

        // Account button (top left)
        var accountBtn = new game.PixelButton(
            me.game.viewport.width / 2 - 100,
            me.game.viewport.height - 120,
            'TÀI KHOẢN',
            function () {
                me.state.change(me.state.ACCOUNT);
            }
        );
        me.game.world.addChild(accountBtn, 12);

        // Rank button (top right)
        var rankBtn = new game.PixelButton(
            me.game.viewport.width / 2 + 100,
            me.game.viewport.height - 120,
            'XẾP HẠNG',
            function () {
                me.state.change(me.state.RANK);
            }
        );
        me.game.world.addChild(rankBtn, 12);

        // Theme selection button
        var getThemeLabel = function () {
            var mode = game.data.themeMode;
            if (mode === 'city') return 'THEME: CITY';
            if (mode === 'galaxy') return 'THEME: GALAXY';
            return 'THEME: AUTO';
        };

        var themeBtn = new game.PixelButton(
            me.game.viewport.width / 2 - 100,
            me.game.viewport.height - 70,
            getThemeLabel(),
            function () {
                // Cycle through themes: city -> galaxy -> auto -> city
                var currentMode = game.data.themeMode;
                var newMode;
                if (currentMode === 'city') {
                    newMode = 'galaxy';
                } else if (currentMode === 'galaxy') {
                    newMode = 'auto';
                } else {
                    newMode = 'city';
                }

                // Apply new theme
                game.setThemeMode(newMode);

                // Update button text
                themeBtn.text = getThemeLabel();

                // Update logo image immediately
                if (that.logo) {
                    that.logo.image = me.loader.getImage(game.getThemedAsset('logo'));
                }
            }
        );
        me.game.world.addChild(themeBtn, 12);

        // Info button (middle right)
        var infoBtn = new game.PixelButton(
            me.game.viewport.width / 2 + 100,
            me.game.viewport.height - 70,
            'THÔNG TIN',
            function () {
                game.showInfoModal();
            }
        );
        me.game.world.addChild(infoBtn, 12);
    },

    onDestroyEvent: function () {
        me.event.unsubscribe(this.handler);
        me.input.unbindKey(me.input.KEY.ENTER);
        me.input.unbindKey(me.input.KEY.SPACE);
        me.input.unbindPointer(me.input.pointer.LEFT);
        this.ground1 = null;
        this.ground2 = null;
        me.game.world.removeChild(this.logo);
        this.logo = null;
    }
});
