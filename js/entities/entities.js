game.BirdEntity = me.Entity.extend({
    init: function (x, y) {
        var settings = {};
        settings.image = game.getThemedAsset('clumsy');
        settings.width = 85;
        settings.height = 60;
        settings.framewidth = 85;
        settings.frameheight = 60;

        this._super(me.Entity, 'init', [x, y, settings]);
        this.alwaysUpdate = true;
        this.body.gravity = 0;
        this.maxAngleRotation = Number.prototype.degToRad(-30);
        this.maxAngleRotationDown = Number.prototype.degToRad(35);

        // Track current theme for dynamic updates
        this.lastTheme = game.data.currentTheme;

        // Animation với 5 frames
        this.renderable.addAnimation("flying", [0, 1, 2, 3, 4]);
        this.renderable.addAnimation("idle", [0, 1, 2, 3, 4]);
        this.renderable.setCurrentAnimation("flying");
        this.renderable.animationspeed = 3;

        this.body.removeShapeAt(0);
        this.body.addShape(new me.Ellipse(5, 5, 71, 51));

        // Physics mượt hơn
        this.velocity = 0;
        this.gravity = 0.5;
        this.jumpForce = -8;
        this.maxVelocity = 10;

        this.currentAngle = 0;
        this.endTween = null;
        this.collided = false;
    },

    update: function (dt) {
        this.pos.x = 60;
        this.renderable.update(dt);

        // Check if theme changed and reload sprite
        if (this.lastTheme !== game.data.currentTheme) {
            this.renderable.image = me.loader.getImage(game.getThemedAsset('clumsy'));
            this.lastTheme = game.data.currentTheme;
        }

        if (!game.data.start) {
            return this._super(me.Entity, 'update', [dt]);
        }

        // Physics mượt hơn với gia tốc
        if (me.input.isKeyPressed('fly')) {
            me.audio.play('wing');
            this.velocity = this.jumpForce;
        }

        // Gravity
        this.velocity += this.gravity;
        if (this.velocity > this.maxVelocity) {
            this.velocity = this.maxVelocity;
        }

        this.pos.y += this.velocity;

        // Rotation dựa trên velocity
        this.currentAngle = (this.velocity / this.maxVelocity) * this.maxAngleRotationDown;
        if (this.currentAngle < this.maxAngleRotation) {
            this.currentAngle = this.maxAngleRotation;
        }
        if (this.currentAngle > this.maxAngleRotationDown) {
            this.currentAngle = this.maxAngleRotationDown;
        }

        this.renderable.currentTransform.identity();
        this.renderable.currentTransform.rotate(this.currentAngle);
        me.Rect.prototype.updateBounds.apply(this);

        var hitSky = -80; // bird height + 20px
        if (this.pos.y <= hitSky || this.collided) {
            game.data.start = false;
            me.audio.play("lose");
            this.endAnimation();
            return false;
        }
        me.collision.check(this);
        return true;
    },

    onCollision: function (response) {
        var obj = response.b;
        if (obj.type === 'pipe' || obj.type === 'ground') {
            me.device.vibrate(500);
            this.collided = true;
            // Tạo explosion
            var explosion = me.pool.pull('explosion', this.pos.x, this.pos.y);
            me.game.world.addChild(explosion, 15);
        }
        // remove the hit box
        if (obj.type === 'hit') {
            me.game.world.removeChildNow(obj);
            game.data.steps++;
            me.audio.play('hit');
        }
    },

    endAnimation: function () {
        me.game.viewport.fadeOut("#fff", 100);
        var currentPos = this.pos.y;
        this.endTween = new me.Tween(this.pos);
        this.endTween.easing(me.Tween.Easing.Exponential.InOut);

        this.renderable.currentTransform.identity();
        this.renderable.currentTransform.rotate(Number.prototype.degToRad(90));
        var finalPos = me.game.viewport.height - this.renderable.width / 2 - 96;
        this.endTween
            .to({ y: currentPos }, 1000)
            .to({ y: finalPos }, 1000)
            .onComplete(function () {
                me.state.change(me.state.GAME_OVER);
            });
        this.endTween.start();
    }

});


game.PipeEntity = me.Entity.extend({
    init: function (x, y) {
        var settings = {};
        settings.image = this.image = me.loader.getImage(game.getThemedAsset('pipe'));
        settings.width = 148;
        settings.height = 1664;
        settings.framewidth = 148;
        settings.frameheight = 1664;

        this._super(me.Entity, 'init', [x, y, settings]);
        this.alwaysUpdate = true;
        this.body.gravity = 0;
        this.baseSpeed = -5;
        this.body.vel.set(this.baseSpeed, 0);
        this.type = 'pipe';
    },

    update: function (dt) {
        if (!game.data.start) {
            return this._super(me.Entity, 'update', [dt]);
        }

        // Tăng tốc độ sau 10 điểm
        var speedBoost = 0;
        if (game.data.steps > 10) {
            speedBoost = -(game.data.steps - 10) * 0.1;
        }
        this.body.vel.x = this.baseSpeed + speedBoost;

        this.pos.add(this.body.vel);
        if (this.pos.x < -this.image.width) {
            me.game.world.removeChild(this);
        }
        me.Rect.prototype.updateBounds.apply(this);
        this._super(me.Entity, 'update', [dt]);
        return true;
    },

});

game.PipeGenerator = me.Renderable.extend({
    init: function () {
        this._super(me.Renderable, 'init', [0, me.game.viewport.width, me.game.viewport.height, 92]);
        this.alwaysUpdate = true;
        this.generate = 0;
        this.pipeFrequency = 92;
        this.pipeHoleSize = 1240;
        this.posX = me.game.viewport.width;
    },

    update: function (dt) {
        if (this.generate++ % this.pipeFrequency == 0) {
            var posY = Number.prototype.random(
                me.video.renderer.getHeight() - 100,
                200
            );
            var posY2 = posY - me.game.viewport.height - this.pipeHoleSize;
            var pipe1 = new me.pool.pull('pipe', this.posX, posY);
            var pipe2 = new me.pool.pull('pipe', this.posX, posY2);
            var hitPos = posY - 100;
            var hit = new me.pool.pull("hit", this.posX, hitPos);
            pipe1.renderable.currentTransform.scaleY(-1);
            me.game.world.addChild(pipe1, 10);
            me.game.world.addChild(pipe2, 10);
            me.game.world.addChild(hit, 11);
        }
        this._super(me.Entity, "update", [dt]);
    },

});

game.HitEntity = me.Entity.extend({
    init: function (x, y) {
        var settings = {};
        settings.image = this.image = me.loader.getImage(game.getThemedAsset('hit'));
        settings.width = 148;
        settings.height = 60;
        settings.framewidth = 148;
        settings.frameheight = 60;

        this._super(me.Entity, 'init', [x, y, settings]);
        this.alwaysUpdate = true;
        this.body.gravity = 0;
        this.updateTime = false;
        this.renderable.alpha = 0;
        this.baseSpeed = -5;
        this.body.accel.set(this.baseSpeed, 0);
        this.body.removeShapeAt(0);
        this.body.addShape(new me.Rect(0, 0, settings.width - 30, settings.height - 30));
        this.type = 'hit';
    },

    update: function (dt) {
        // Tăng tốc độ sau 10 điểm
        var speedBoost = 0;
        if (game.data.steps > 10) {
            speedBoost = -(game.data.steps - 10) * 0.1;
        }
        this.body.accel.x = this.baseSpeed + speedBoost;

        this.pos.add(this.body.accel);
        if (this.pos.x < -this.image.width) {
            me.game.world.removeChild(this);
        }
        me.Rect.prototype.updateBounds.apply(this);
        this._super(me.Entity, "update", [dt]);
        return true;
    },

});

game.Ground = me.Entity.extend({
    init: function (x, y) {
        var settings = {};
        settings.image = me.loader.getImage(game.getThemedAsset('ground'));
        settings.width = 900;
        settings.height = 96;
        this._super(me.Entity, 'init', [x, y, settings]);
        this.alwaysUpdate = true;
        this.body.gravity = 0;
        this.baseSpeed = -4;
        this.body.vel.set(this.baseSpeed, 0);
        this.type = 'ground';

        // Track current theme for dynamic updates
        this.lastTheme = game.data.currentTheme;
    },

    update: function (dt) {
        // Check if theme changed and reload sprite
        if (this.lastTheme !== game.data.currentTheme) {
            this.renderable.image = me.loader.getImage(game.getThemedAsset('ground'));
            this.lastTheme = game.data.currentTheme;
        }

        // Tăng tốc độ sau 10 điểm
        var speedBoost = 0;
        if (game.data.steps > 10) {
            speedBoost = -(game.data.steps - 10) * 0.08;
        }
        this.body.vel.x = this.baseSpeed + speedBoost;

        this.pos.add(this.body.vel);
        if (this.pos.x < -this.renderable.width) {
            this.pos.x = me.video.renderer.getWidth() - 10;
        }
        me.Rect.prototype.updateBounds.apply(this);
        return this._super(me.Entity, 'update', [dt]);
    }

});

// Explosion Entity
game.ExplosionEntity = me.Entity.extend({
    init: function (x, y) {
        var settings = {};
        settings.image = game.getThemedAsset('explosion');
        settings.width = 85;
        settings.height = 60;
        settings.framewidth = 85;
        settings.frameheight = 60;

        this._super(me.Entity, 'init', [x - 20, y - 45, settings]);
        this.alwaysUpdate = true;
        this.floating = true;
        this.z = 100;
        this.body.gravity = 0;

        // Animation với 15 frames đầu (0-14)
        var self = this;
        this.renderable.addAnimation("explode", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
        this.renderable.setCurrentAnimation("explode", function () {
            me.game.world.removeChild(self);
        });
        this.renderable.animationspeed = 3;

        // Scale lên 1.5 lần
        this.renderable.scale(1.5, 1.5);
    },

    update: function (dt) {
        this.renderable.update(dt);
        return true;
    }
});
