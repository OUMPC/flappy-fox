var game = {
    data: {
        score: 0,
        steps: 0,
        start: false,
        newHiScore: false,
        muted: false,
        themeMode: localStorage.getItem('themeMode') || 'auto', // 'city', 'galaxy', 'auto'
        currentTheme: 'city', // Currently active theme
        themeTransitioned: false // Flag for auto mode transition
    },

    resources: [
        // City theme images
        { name: "bg_city", type: "image", src: "data/img/city/bg.png" },
        { name: "clumsy_city", type: "image", src: "data/img/city/clumsy.png" },
        { name: "pipe_city", type: "image", src: "data/img/city/pipe.png" },
        { name: "logo_city", type: "image", src: "data/img/city/logo.png" },
        { name: "ground_city", type: "image", src: "data/img/city/ground.png" },
        { name: "gameover_city", type: "image", src: "data/img/city/gameover.png" },
        { name: "gameoverbg_city", type: "image", src: "data/img/city/gameoverbg.png" },
        { name: "hit_city", type: "image", src: "data/img/city/hit.png" },
        { name: "getready_city", type: "image", src: "data/img/city/getready.png" },
        { name: "new_city", type: "image", src: "data/img/city/new.png" },
        { name: "share_city", type: "image", src: "data/img/city/share.png" },
        { name: "tweet_city", type: "image", src: "data/img/city/tweet.png" },
        { name: "explosion_city", type: "image", src: "data/img/city/explosion.png" },

        // Galaxy theme images
        { name: "bg_galaxy", type: "image", src: "data/img/galaxy/bg.png" },
        { name: "clumsy_galaxy", type: "image", src: "data/img/galaxy/clumsy.png" },
        { name: "pipe_galaxy", type: "image", src: "data/img/galaxy/pipe.png" },
        { name: "logo_galaxy", type: "image", src: "data/img/galaxy/logo.png" },
        { name: "ground_galaxy", type: "image", src: "data/img/galaxy/ground.png" },
        { name: "gameover_galaxy", type: "image", src: "data/img/galaxy/gameover.png" },
        { name: "gameoverbg_galaxy", type: "image", src: "data/img/galaxy/gameoverbg.png" },
        { name: "hit_galaxy", type: "image", src: "data/img/galaxy/hit.png" },
        { name: "getready_galaxy", type: "image", src: "data/img/galaxy/getready.png" },
        { name: "new_galaxy", type: "image", src: "data/img/galaxy/new.png" },
        { name: "share_galaxy", type: "image", src: "data/img/galaxy/share.png" },
        { name: "tweet_galaxy", type: "image", src: "data/img/galaxy/tweet.png" },
        { name: "explosion_galaxy", type: "image", src: "data/img/galaxy/explosion.png" },

        // sounds
        { name: "theme", type: "audio", src: "data/bgm/" },
        { name: "hit", type: "audio", src: "data/sfx/" },
        { name: "lose", type: "audio", src: "data/sfx/" },
        { name: "wing", type: "audio", src: "data/sfx/" },

    ],

    // Get themed asset name (e.g., "bg" + "_city" = "bg_city")
    getThemedAsset: function (assetName) {
        return assetName + '_' + this.data.currentTheme;
    },

    // Switch to a different theme
    switchTheme: function (newTheme) {
        if (newTheme === 'auto') {
            // Auto mode: determine theme based on score
            this.data.currentTheme = (this.data.steps >= 10) ? 'galaxy' : 'city';
        } else {
            this.data.currentTheme = newTheme;
        }
    },

    // Set theme mode and save to localStorage
    setThemeMode: function (mode) {
        this.data.themeMode = mode;
        localStorage.setItem('themeMode', mode);

        // Apply theme immediately
        if (mode === 'auto') {
            this.data.currentTheme = (this.data.steps >= 10) ? 'galaxy' : 'city';
        } else {
            this.data.currentTheme = mode;
        }
    },

    "onload": function () {
        if (!me.video.init(900, 600, {
            wrapper: "screen",
            scale: "auto",
            scaleMethod: "fit"
        })) {
            alert("Your browser does not support HTML5 canvas.");
            return;
        }
        me.audio.init("mp3,ogg");
        me.loader.preload(game.resources, this.loaded.bind(this));
    },

    "loaded": function () {
        // Initialize current theme based on saved mode
        if (this.data.themeMode === 'auto') {
            this.data.currentTheme = 'city'; // Auto always starts with city
        } else {
            this.data.currentTheme = this.data.themeMode; // Use saved theme
        }

        me.state.set(me.state.MENU, new game.TitleScreen());
        me.state.set(me.state.PLAY, new game.PlayScreen());
        me.state.set(me.state.GAME_OVER, new game.GameOverScreen());
        me.state.ACCOUNT = me.state.USER + 1;
        me.state.RANK = me.state.USER + 2;
        me.state.set(me.state.ACCOUNT, new game.AccountScreen());
        me.state.set(me.state.RANK, new game.RankScreen());

        me.input.bindKey(me.input.KEY.SPACE, "fly", true);
        me.input.bindKey(me.input.KEY.M, "mute", true);
        me.input.bindPointer(me.input.KEY.SPACE);

        me.pool.register("clumsy", game.BirdEntity);
        me.pool.register("pipe", game.PipeEntity, true);
        me.pool.register("hit", game.HitEntity, true);
        me.pool.register("ground", game.Ground, true);
        me.pool.register("explosion", game.ExplosionEntity, true);

        me.state.change(me.state.MENU);
    }
};
