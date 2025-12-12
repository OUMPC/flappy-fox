game.TitleScreen = me.ScreenObject.extend({
    init: function(){
        this._super(me.ScreenObject, 'init');
        this.font = null;
        this.ground1 = null;
        this.ground2 = null;
        this.logo = null;
    },

    onResetEvent: function() {
        me.audio.stop("theme");
        game.data.newHiScore = false;

        me.game.world.addChild(new BackgroundLayer('bg', 1));
        
        // Check nếu chưa có tên thì hiện modal
        var playerName = game.Player.init();
        if (!localStorage.getItem('nameEntered')) {
            var modal = new game.NameInputModal(function() {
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
            me.game.viewport.width/2,
            me.game.viewport.height/2 - 20,
            {image: 'logo'}
        );
        me.game.world.addChild(this.logo, 10);

        var that = this;
        var logoTween = me.pool.pull("me.Tween", this.logo.pos)
            .to({y: me.game.viewport.height/2 - 100}, 1000)
            .easing(me.Tween.Easing.Exponential.InOut).start();

        this.ground1 = me.pool.pull("ground", 0, me.video.renderer.getHeight() - 96);
        this.ground2 = me.pool.pull("ground", me.video.renderer.getWidth(),
                                    me.video.renderer.getHeight() - 96);
        me.game.world.addChild(this.ground1, 11);
        me.game.world.addChild(this.ground2, 11);

        me.game.world.addChild(new (me.Renderable.extend ({
            init: function() {
                this._super(me.Renderable, 'init', [0, 0, 100, 100]);
                this.text = me.device.touch ? 'Chạm để bắt đầu' : 'BẤM "SPACE" HOẶC CLICK CHUỘT ĐỂ BẮT ĐẦU \n\t\t\t\t\t\t\t\t\t\t\tBẤM "M" ĐỂ TẮT ÂM THANH';
                this.font = new me.Font('sans', 28, '#1d1517ff');
            },
            draw: function (renderer) {
                var measure = this.font.measureText(renderer, this.text);
                var xpos = me.game.viewport.width/2 - measure.width/2;
                var ypos = me.game.viewport.height/2 + 50;
                this.font.draw(renderer, this.text, xpos, ypos);
            }
        })), 12);
        
        // Account button
        var accountBtn = new game.PixelButton(
            me.game.viewport.width/2 - 165,
            me.game.viewport.height - 100,
            'TÀI KHOẢN',
            function() {
                me.state.change(me.state.ACCOUNT);
            }
        );
        me.game.world.addChild(accountBtn, 12);
        
        // Rank button
        var rankBtn = new game.PixelButton(
            me.game.viewport.width/2 - 5,
            me.game.viewport.height - 100,
            'XẾP HẠNG',
            function() {
                me.state.change(me.state.RANK);
            }
        );
        me.game.world.addChild(rankBtn, 12);
        
        // Fullscreen button
        var fullscreenBtn = new game.PixelButton(
            me.game.viewport.width/2 + 155,
            me.game.viewport.height - 100,
            'FULL',
            function() {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen();
                } else {
                    document.exitFullscreen();
                }
            }
        );
        me.game.world.addChild(fullscreenBtn, 12);
        
        // Info button
        var infoBtn = new game.PixelButton(
            me.game.viewport.width/2,
            me.game.viewport.height - 50,
            'THÔNG TIN',
            function() {
                game.showInfoModal();
            }
        );
        me.game.world.addChild(infoBtn, 12);
    },

    onDestroyEvent: function() {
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
