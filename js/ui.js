// Pixel Button Entity
game.PixelButton = me.Renderable.extend({
    init: function (x, y, text, callback) {
        this._super(me.Renderable, 'init', [x - 75, y, 150, 40]);

        this.text = text;
        this.callback = callback;
        this.isHovered = false;
        this.isClickable = true;
        this.font = new me.Font('monospace', 18, '#fff');
        this.floating = true;

        // Đăng ký pointer events
        me.input.registerPointerEvent('pointerdown', this, this.onClick.bind(this));
        me.input.registerPointerEvent('pointermove', this, this.onMove.bind(this));
    },

    update: function (dt) {
        return true;
    },

    draw: function (renderer) {
        // Pixel button background
        var color = this.isHovered ? '#4a90e2' : '#2c3e50';
        renderer.setColor(color);
        renderer.fillRect(this.pos.x, this.pos.y, this.width, this.height);

        // Border pixel style
        renderer.setColor('#fff');
        renderer.strokeRect(this.pos.x, this.pos.y, this.width, this.height);
        renderer.strokeRect(this.pos.x + 2, this.pos.y + 2, this.width - 4, this.height - 4);

        // Text
        var measure = this.font.measureText(renderer, this.text);
        this.font.draw(
            renderer,
            this.text,
            this.pos.x + this.width / 2 - measure.width / 2,
            this.pos.y + 12
        );
    },

    onClick: function (event) {
        if (this.inBounds(event.gameX, event.gameY) && this.callback) {
            this.callback();
            return false;
        }
        return true;
    },

    onMove: function (event) {
        this.isHovered = this.inBounds(event.gameX, event.gameY);
        return true;
    },

    inBounds: function (x, y) {
        return x >= this.pos.x && x <= this.pos.x + this.width &&
            y >= this.pos.y && y <= this.pos.y + this.height;
    }
});

// Modal nhập tên
game.NameInputModal = me.Renderable.extend({
    init: function (onSubmit) {
        this._super(me.Renderable, 'init', [0, 0, me.game.viewport.width, me.game.viewport.height]);
        this.floating = true;
        this.z = 1000;
        this.onSubmit = onSubmit;
        this.font = new me.Font('monospace', 28, '#fff');
        this.titleFont = new me.Font('monospace', 36, '#fff', 'center');

        // Tạo input HTML
        this.createInput();
    },

    createInput: function () {
        var that = this;

        // Tạo overlay
        this.overlay = document.createElement('div');
        this.overlay.style.position = 'fixed';
        this.overlay.style.top = '0';
        this.overlay.style.left = '0';
        this.overlay.style.width = '100%';
        this.overlay.style.height = '100%';
        this.overlay.style.background = 'rgba(0, 0, 0, 0.8)';
        this.overlay.style.zIndex = '9999';
        this.overlay.style.display = 'flex';
        this.overlay.style.justifyContent = 'center';
        this.overlay.style.alignItems = 'center';

        // Modal box
        var modal = document.createElement('div');
        modal.style.background = '#2c3e50';
        modal.style.padding = '40px';
        modal.style.borderRadius = '0';
        modal.style.border = '4px solid #fff';
        modal.style.boxShadow = 'inset 0 0 0 2px #2c3e50, inset 0 0 0 4px #fff';
        modal.style.textAlign = 'center';
        modal.style.fontFamily = 'monospace';

        // Title
        var title = document.createElement('h2');
        title.textContent = 'NHẬP TÊN CỦA BẠN';
        title.style.color = '#fff';
        title.style.marginBottom = '20px';
        title.style.fontSize = '32px';
        title.style.textShadow = '4px 4px 0 #000';

        // Input
        this.input = document.createElement('input');
        this.input.type = 'text';
        this.input.placeholder = 'Tên của bạn...';
        this.input.style.width = '300px';
        this.input.style.padding = '15px';
        this.input.style.fontSize = '20px';
        this.input.style.border = '4px solid #fff';
        this.input.style.background = '#34495e';
        this.input.style.color = '#fff';
        this.input.style.fontFamily = 'monospace';
        this.input.style.outline = 'none';
        this.input.maxLength = 20;

        // Button container
        var btnContainer = document.createElement('div');
        btnContainer.style.marginTop = '20px';
        btnContainer.style.display = 'flex';
        btnContainer.style.gap = '10px';
        btnContainer.style.justifyContent = 'center';

        // OK Button
        var okBtn = document.createElement('button');
        okBtn.textContent = 'XÁC NHẬN';
        okBtn.style.padding = '15px 30px';
        okBtn.style.fontSize = '18px';
        okBtn.style.border = '4px solid #fff';
        okBtn.style.background = '#27ae60';
        okBtn.style.color = '#fff';
        okBtn.style.cursor = 'pointer';
        okBtn.style.fontFamily = 'monospace';
        okBtn.style.fontWeight = 'bold';
        okBtn.onclick = function () {
            that.submit();
        };

        // Skip Button
        var skipBtn = document.createElement('button');
        skipBtn.textContent = 'BỎ QUA';
        skipBtn.style.padding = '15px 30px';
        skipBtn.style.fontSize = '18px';
        skipBtn.style.border = '4px solid #fff';
        skipBtn.style.background = '#e74c3c';
        skipBtn.style.color = '#fff';
        skipBtn.style.cursor = 'pointer';
        skipBtn.style.fontFamily = 'monospace';
        skipBtn.style.fontWeight = 'bold';
        skipBtn.onclick = function () {
            that.skip();
        };

        // Enter key
        this.input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                that.submit();
            }
        });

        btnContainer.appendChild(okBtn);
        btnContainer.appendChild(skipBtn);
        modal.appendChild(title);
        modal.appendChild(this.input);
        modal.appendChild(btnContainer);
        this.overlay.appendChild(modal);
        document.body.appendChild(this.overlay);

        // Focus input
        setTimeout(function () {
            that.input.focus();
        }, 100);
    },

    submit: function () {
        var name = this.input.value.trim();
        if (name) {
            game.Player.setName(name);
        } else {
            game.Player.setName(game.Player.generateName());
        }
        this.close();
    },

    skip: function () {
        game.Player.setName(game.Player.generateName());
        this.close();
    },

    close: function () {
        if (this.overlay && this.overlay.parentNode) {
            document.body.removeChild(this.overlay);
        }
        me.game.world.removeChild(this);
        if (this.onSubmit) {
            this.onSubmit();
        }
    },

    draw: function (renderer) {
        // Không cần vẽ gì, dùng HTML
    }
});

// Account Screen
game.AccountScreen = me.ScreenObject.extend({
    init: function () {
        this._super(me.ScreenObject, 'init');
    },

    onResetEvent: function () {
        me.game.world.addChild(new BackgroundLayer('bg', 1));

        // Ground
        this.ground1 = me.pool.pull('ground', 0, me.game.viewport.height - 96);
        this.ground2 = me.pool.pull('ground', me.game.viewport.width, me.game.viewport.height - 96);
        me.game.world.addChild(this.ground1, 11);
        me.game.world.addChild(this.ground2, 11);

        // Back button
        var backBtn = new game.PixelButton(
            me.game.viewport.width / 2 - 85,
            me.game.viewport.height - 150,
            'QUAY LẠI',
            function () {
                me.state.change(me.state.MENU);
            }
        );
        me.game.world.addChild(backBtn, 12);

        // Change name button
        var changeNameBtn = new game.PixelButton(
            me.game.viewport.width / 2 + 85,
            me.game.viewport.height - 150,
            'ĐỔI TÊN',
            function () {
                game.showChangeNameModal();
            }
        );
        me.game.world.addChild(changeNameBtn, 12);

        // Account info
        this.infoPanel = new (me.Renderable.extend({
            init: function () {
                this._super(me.Renderable, 'init', [0, 0, me.game.viewport.width, me.game.viewport.height]);
                this.floating = true;
                this.titleFont = new me.Font('monospace', 48, '#fff', 'center');
                this.font = new me.Font('monospace', 32, '#fff', 'center');
                this.loading = true;
                this.playerName = game.Player.getName();
                this.bestScore = me.save.topSteps || 0;
                var self = this;

                // Fetch từ API
                game.API.getScores().then(function (scores) {
                    console.log('Fetched scores:', scores);
                    var myScore = null;
                    for (var i = 0; i < scores.length; i++) {
                        if (scores[i].name === self.playerName) {
                            myScore = scores[i];
                            break;
                        }
                    }
                    if (myScore) {
                        self.bestScore = myScore.score;
                    }
                    self.loading = false;
                }).catch(function (err) {
                    console.error('Error fetching scores:', err);
                    self.loading = false;
                });
            },

            draw: function (renderer) {
                // Title
                this.titleFont.draw(
                    renderer,
                    'THÔNG TIN TÀI KHOẢN',
                    me.game.viewport.width / 2,
                    100
                );

                // Panel background
                renderer.setColor('#2c3e50');
                renderer.fillRect(
                    me.game.viewport.width / 2 - 250,
                    200,
                    500,
                    200
                );
                renderer.setColor('#fff');
                renderer.strokeRect(
                    me.game.viewport.width / 2 - 250,
                    200,
                    500,
                    200
                );
                renderer.strokeRect(
                    me.game.viewport.width / 2 - 248,
                    202,
                    496,
                    196
                );

                if (this.loading) {
                    this.font.draw(renderer, 'Đang tải...', me.game.viewport.width / 2, 280);
                } else {
                    this.font.draw(renderer, 'Tên: ' + this.playerName, me.game.viewport.width / 2, 250);
                    this.font.draw(renderer, 'Kỷ lục: ' + this.bestScore, me.game.viewport.width / 2, 310);
                }
            }
        }))();
        me.game.world.addChild(this.infoPanel, 12);
    },

    onDestroyEvent: function () {
        this.ground1 = null;
        this.ground2 = null;
    }
});

// Rank Screen
game.RankScreen = me.ScreenObject.extend({
    init: function () {
        this._super(me.ScreenObject, 'init');
    },

    onResetEvent: function () {
        me.game.world.addChild(new BackgroundLayer('bg', 1));

        // Ground
        this.ground1 = me.pool.pull('ground', 0, me.game.viewport.height - 96);
        this.ground2 = me.pool.pull('ground', me.game.viewport.width, me.game.viewport.height - 96);
        me.game.world.addChild(this.ground1, 11);
        me.game.world.addChild(this.ground2, 11);

        // Back button
        var backBtn = new game.PixelButton(
            me.game.viewport.width / 2,

            me.game.viewport.height - 50,
            'QUAY LẠI',
            function () {
                me.state.change(me.state.MENU);
            }
        );
        me.game.world.addChild(backBtn, 12);

        // Leaderboard with HTML scroll
        this.createLeaderboardHTML();
    },

    createLeaderboardHTML: function () {
        var self = this;

        // CSS thanh cuộn pixel style
        var style = document.createElement('style');
        style.innerHTML = '#leaderboard-scroll::-webkit-scrollbar { width: 16px; }' +
            '#leaderboard-scroll::-webkit-scrollbar-track { background: #34495e; border: 2px solid #fff; }' +
            '#leaderboard-scroll::-webkit-scrollbar-thumb { background: #95a5a6; border: 2px solid #fff; }' +
            '#leaderboard-scroll::-webkit-scrollbar-thumb:hover { background: #7f8c8d; }';
        document.head.appendChild(style);

        // Container chính - 55vh
        this.mainContainer = document.createElement('div');
        this.mainContainer.style.position = 'fixed';
        this.mainContainer.style.top = '45%';
        this.mainContainer.style.left = '50%';
        this.mainContainer.style.transform = 'translate(-50%, -50%)';
        this.mainContainer.style.width = '480px';
        this.mainContainer.style.height = '65vh';
        this.mainContainer.style.maxHeight = '500px';
        this.mainContainer.style.display = 'flex';
        this.mainContainer.style.flexDirection = 'column';
        this.mainContainer.style.zIndex = '9998';

        // Title
        var title = document.createElement('div');
        title.style.fontSize = '32px';
        title.style.textAlign = 'center';
        title.style.padding = '10px';
        title.style.textShadow = '3px 3px 0 #000';
        title.style.color = '#fff';
        title.style.fontFamily = 'monospace';
        title.style.fontWeight = 'bold';
        title.textContent = 'BẢNG XẾP HẠNG';

        // Bảng điểm với scroll
        this.leaderboardDiv = document.createElement('div');
        this.leaderboardDiv.id = 'leaderboard-scroll';
        this.leaderboardDiv.style.flex = '1';
        this.leaderboardDiv.style.background = 'rgba(44, 62, 80, 0.95)';
        this.leaderboardDiv.style.border = '4px solid #fff';
        this.leaderboardDiv.style.boxShadow = 'inset 0 0 0 2px #2c3e50';
        this.leaderboardDiv.style.overflowY = 'auto';
        this.leaderboardDiv.style.overflowX = 'hidden';
        this.leaderboardDiv.style.fontFamily = 'monospace';
        this.leaderboardDiv.style.color = '#fff';
        this.leaderboardDiv.innerHTML = '<div style="padding: 15px; text-align: center; font-size: 18px;">Đang tải...</div>';

        // Footer - Thông tin cá nhân
        this.footerDiv = document.createElement('div');
        this.footerDiv.style.marginTop = '8px';
        this.footerDiv.style.height = '45px';
        this.footerDiv.style.background = '#2c3e50';
        this.footerDiv.style.border = '4px solid #fff';
        this.footerDiv.style.boxShadow = 'inset 0 0 0 2px #2c3e50';
        this.footerDiv.style.fontFamily = 'monospace';
        this.footerDiv.style.color = '#f39c12';
        this.footerDiv.style.fontSize = '20px';
        this.footerDiv.style.display = 'flex';
        this.footerDiv.style.alignItems = 'center';
        this.footerDiv.style.justifyContent = 'center';
        this.footerDiv.style.fontWeight = 'bold';
        this.footerDiv.style.textShadow = '2px 2px 0 #000';
        this.footerDiv.textContent = 'Bạn: --- | Điểm: ---';

        this.mainContainer.appendChild(title);
        this.mainContainer.appendChild(this.leaderboardDiv);
        this.mainContainer.appendChild(this.footerDiv);
        document.body.appendChild(this.mainContainer);

        // Fetch data
        game.API.getScores().then(function (scores) {
            // Validate and cleanup invalid scores
            var validScores = game.API.cleanupInvalidScores(scores);

            var allScores = validScores.sort(function (a, b) {
                return b.score - a.score;
            });

            var playerName = game.Player.getName();
            var myRank = -1;
            var myScore = 0;

            // Tìm vị trí của mình
            for (var i = 0; i < allScores.length; i++) {
                if (allScores[i].name === playerName) {
                    myRank = i + 1;
                    myScore = allScores[i].score;
                    break;
                }
            }

            // Clear existing content
            self.leaderboardDiv.innerHTML = '';

            // Hiển thị tất cả scores với overflow scroll - dùng DOM thay vì innerHTML
            if (allScores.length === 0) {
                var emptyDiv = document.createElement('div');
                emptyDiv.style.padding = '20px';
                emptyDiv.style.textAlign = 'center';
                emptyDiv.style.color = '#fff';
                emptyDiv.textContent = 'Chưa có dữ liệu';
                self.leaderboardDiv.appendChild(emptyDiv);
            } else {
                for (var i = 0; i < allScores.length; i++) {
                    var score = allScores[i];
                    var isMe = score.name === playerName;
                    var bgColor = isMe ? '#f39c12' : 'transparent';
                    var textColor = isMe ? '#000' : '#fff';
                    var rankColor = i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : textColor;

                    // Tạo row element
                    var rowDiv = document.createElement('div');
                    rowDiv.style.padding = '6px 8px';
                    rowDiv.style.background = bgColor;
                    rowDiv.style.borderBottom = '1px solid #34495e';
                    rowDiv.style.display = 'flex';
                    rowDiv.style.justifyContent = 'space-between';
                    rowDiv.style.alignItems = 'center';

                    // Rank
                    var rankSpan = document.createElement('span');
                    rankSpan.style.color = rankColor;
                    rankSpan.style.fontWeight = 'bold';
                    rankSpan.style.width = '40px';
                    rankSpan.style.fontSize = '14px';
                    rankSpan.textContent = (i + 1) + '.';

                    // Name - QUAN TRỌNG: dùng innerText để tránh XSS
                    var nameSpan = document.createElement('span');
                    nameSpan.style.color = textColor;
                    nameSpan.style.flex = '1';
                    nameSpan.style.fontSize = '14px';
                    nameSpan.style.overflow = 'hidden';
                    nameSpan.style.textOverflow = 'ellipsis';
                    nameSpan.style.whiteSpace = 'nowrap';
                    nameSpan.innerText = score.name; // Dùng innerText thay vì innerHTML để tránh XSS!

                    // Score
                    var scoreSpan = document.createElement('span');
                    scoreSpan.style.color = textColor;
                    scoreSpan.style.fontWeight = 'bold';
                    scoreSpan.style.fontSize = '14px';
                    scoreSpan.style.marginLeft = '10px';
                    scoreSpan.textContent = score.score;

                    rowDiv.appendChild(rankSpan);
                    rowDiv.appendChild(nameSpan);
                    rowDiv.appendChild(scoreSpan);
                    self.leaderboardDiv.appendChild(rowDiv);
                }
            }

            // Cập nhật footer
            if (myRank > 0) {
                self.footerDiv.textContent = 'Bạn: Top #' + myRank + ' | Điểm: ' + myScore;
            } else {
                self.footerDiv.textContent = 'Bạn chưa có trong bảng xếp hạng';
            }
        }).catch(function (err) {
            console.error('Error:', err);
            self.leaderboardDiv.innerHTML = '';
            var errorDiv = document.createElement('div');
            errorDiv.style.textAlign = 'center';
            errorDiv.style.color = '#e74c3c';
            errorDiv.style.padding = '20px';
            errorDiv.textContent = 'Lỗi tải dữ liệu';
            self.leaderboardDiv.appendChild(errorDiv);
        });
    },

    onDestroyEvent: function () {
        // Xóa HTML elements
        if (this.mainContainer && this.mainContainer.parentNode) {
            document.body.removeChild(this.mainContainer);
        };
        this.ground1 = null;
        this.ground2 = null;
    }
});
