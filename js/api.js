// API Manager for leaderboard
game.API = {
    BASE_URL: 'https://64f5ca4d2b07270f705db559.mockapi.io/minigame',
    MAX_ENTRIES: 90,
    SECRET_SALT: 'FlappyFox_MPC_2024_Secret', // Secret key for hashing

    // Simple hash function to prevent score cheating
    hashScore: function (name, score) {
        var str = name + score + this.SECRET_SALT;
        var hash = 0;
        for (var i = 0; i < str.length; i++) {
            var char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash).toString(36);
    },

    // Validate score hash
    validateScoreHash: function (scoreObj) {
        if (!scoreObj.hash) return false;
        var expectedHash = this.hashScore(scoreObj.name, scoreObj.score);
        return scoreObj.hash === expectedHash;
    },

    // Remove invalid scores from array
    cleanupInvalidScores: function (scores) {
        var self = this;
        var validScores = [];
        var invalidIds = [];

        for (var i = 0; i < scores.length; i++) {
            if (this.validateScoreHash(scores[i])) {
                validScores.push(scores[i]);
            } else {
                console.warn('Invalid score detected:', scores[i]);
                invalidIds.push(scores[i].id);
            }
        }

        // Delete invalid scores from API with delay to avoid 429
        invalidIds.forEach(function (id, index) {
            setTimeout(function () {
                self.deleteScore(id);
            }, index * 200); // 200ms delay between each delete
        });

        return validScores;
    },

    // GET all scores
    getScores: function () {
        return fetch(this.BASE_URL)
            .then(function (response) {
                return response.json();
            })
            .catch(function (error) {
                console.error('Error fetching scores:', error);
                return [];
            });
    },

    // POST new score
    createScore: function (name, score) {
        var hash = this.hashScore(name, score);
        return fetch(this.BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                score: score,
                hash: hash
            })
        })
            .then(function (response) {
                return response.json();
            })
            .catch(function (error) {
                console.error('Error creating score:', error);
                return null;
            });
    },

    // PATCH update score
    updateScore: function (id, name, score) {
        var hash = this.hashScore(name, score);
        return fetch(this.BASE_URL + '/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                score: score,
                hash: hash
            })
        })
            .then(function (response) {
                return response.json();
            })
            .catch(function (error) {
                console.error('Error updating score:', error);
                return null;
            });
    },

    // DELETE score
    deleteScore: function (id) {
        return fetch(this.BASE_URL + '/' + id, {
            method: 'DELETE'
        })
            .then(function (response) {
                return response.json();
            })
            .catch(function (error) {
                console.error('Error deleting score:', error);
                return null;
            });
    },

    // Logic chính để sync điểm
    syncScore: function (playerName, newScore) {
        var self = this;
        // 1. GET danh sách
        this.getScores().then(function (scores) {
            // Tìm xem có tên mình không
            var myScore = null;
            for (var i = 0; i < scores.length; i++) {
                if (scores[i].name === playerName) {
                    myScore = scores[i];
                    break;
                }
            }

            if (myScore) {
                // Đã có tên, chỉ update nếu điểm cao hơn
                if (newScore > myScore.score) {
                    self.updateScore(myScore.id, playerName, newScore).then(function () {
                        console.log('Updated score for', playerName, ':', newScore);
                    });
                }
            } else {
                // Chưa có tên
                if (scores.length < self.MAX_ENTRIES) {
                    // Còn chỗ, POST mới
                    self.createScore(playerName, newScore).then(function () {
                        console.log('Created new score for', playerName, ':', newScore);
                    });
                } else {
                    // Đầy rồi, xóa điểm thấp nhất và thêm mới
                    var sorted = scores.sort(function (a, b) {
                        return a.score - b.score;
                    });
                    var lowest = sorted[0];
                    self.deleteScore(lowest.id).then(function () {
                        return self.createScore(playerName, newScore);
                    }).then(function () {
                        console.log('Replaced lowest score with', playerName, ':', newScore);
                    });
                }
            }
        });
    }
};

// Player Manager
game.Player = {
    name: null,

    // Lấy tên từ localStorage hoặc tạo mới
    init: function () {
        this.name = localStorage.getItem('playerName');
        if (!this.name) {
            this.name = this.generateName();
            localStorage.setItem('playerName', this.name);
        }
        return this.name;
    },

    // Tạo tên Unknown-xxxxxx
    generateName: function () {
        const timestamp = Math.floor(Date.now() / 1000);
        const suffix = String(timestamp).slice(-6);
        return 'Unknown-' + suffix;
    },

    // Set tên mới
    setName: function (name) {
        this.name = name;
        localStorage.setItem('playerName', name);
    },

    getName: function () {
        return this.name || this.init();
    }
};

// Change Name Modal
game.showChangeNameModal = function () {
    var overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.background = 'rgba(0, 0, 0, 0.8)';
    overlay.style.zIndex = '10000';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';

    var modal = document.createElement('div');
    modal.style.background = '#2c3e50';
    modal.style.padding = '30px';
    modal.style.border = '4px solid #fff';
    modal.style.boxShadow = 'inset 0 0 0 2px #2c3e50';
    modal.style.fontFamily = 'monospace';
    modal.style.color = '#fff';
    modal.style.minWidth = '400px';

    var title = document.createElement('h2');
    title.textContent = 'ĐỔI TÊN';
    title.style.textAlign = 'center';
    title.style.marginBottom = '20px';
    title.style.fontSize = '32px';
    title.style.textShadow = '3px 3px 0 #000';

    var currentName = document.createElement('p');
    currentName.textContent = 'Tên hiện tại: ' + game.Player.getName();
    currentName.style.marginBottom = '15px';
    currentName.style.fontSize = '16px';

    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Nhập tên mới...';
    input.value = game.Player.getName();
    input.style.width = '100%';
    input.style.padding = '12px';
    input.style.fontSize = '18px';
    input.style.border = '4px solid #fff';
    input.style.background = '#34495e';
    input.style.color = '#fff';
    input.style.fontFamily = 'monospace';
    input.style.outline = 'none';
    input.style.boxSizing = 'border-box';
    input.maxLength = 20;

    var btnContainer = document.createElement('div');
    btnContainer.style.marginTop = '20px';
    btnContainer.style.display = 'flex';
    btnContainer.style.gap = '10px';
    btnContainer.style.justifyContent = 'center';

    var saveBtn = document.createElement('button');
    saveBtn.textContent = 'LƯU';
    saveBtn.style.padding = '10px 30px';
    saveBtn.style.fontSize = '18px';
    saveBtn.style.border = '4px solid #fff';
    saveBtn.style.background = '#27ae60';
    saveBtn.style.color = '#fff';
    saveBtn.style.cursor = 'pointer';
    saveBtn.style.fontFamily = 'monospace';
    saveBtn.style.fontWeight = 'bold';
    saveBtn.onclick = function () {
        var newName = input.value.trim();
        if (newName && newName.length > 0) {
            game.Player.setName(newName);
            document.body.removeChild(overlay);
            me.state.change(me.state.ACCOUNT);
        } else {
            alert('Vui lòng nhập tên hợp lệ!');
        }
    };

    var cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'HỦY';
    cancelBtn.style.padding = '10px 30px';
    cancelBtn.style.fontSize = '18px';
    cancelBtn.style.border = '4px solid #fff';
    cancelBtn.style.background = '#e74c3c';
    cancelBtn.style.color = '#fff';
    cancelBtn.style.cursor = 'pointer';
    cancelBtn.style.fontFamily = 'monospace';
    cancelBtn.style.fontWeight = 'bold';
    cancelBtn.onclick = function () {
        document.body.removeChild(overlay);
    };

    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            saveBtn.click();
        }
    });

    btnContainer.appendChild(saveBtn);
    btnContainer.appendChild(cancelBtn);
    modal.appendChild(title);
    modal.appendChild(currentName);
    modal.appendChild(input);
    modal.appendChild(btnContainer);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    setTimeout(function () {
        input.focus();
        input.select();
    }, 100);
};

// Info Modal
game.showInfoModal = function () {
    var overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.background = 'rgba(0, 0, 0, 0.8)';
    overlay.style.zIndex = '10000';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';

    var modal = document.createElement('div');
    modal.style.background = '#2c3e50';
    modal.style.padding = '30px';
    modal.style.border = '4px solid #fff';
    modal.style.boxShadow = 'inset 0 0 0 2px #2c3e50';
    modal.style.maxWidth = '500px';
    modal.style.fontFamily = 'monospace';
    modal.style.color = '#fff';

    var title = document.createElement('h2');
    title.textContent = 'FLAPPY FOX';
    title.style.textAlign = 'center';
    title.style.marginBottom = '20px';
    title.style.fontSize = '32px';
    title.style.textShadow = '3px 3px 0 #000';

    var content = document.createElement('div');
    content.style.fontSize = '16px';
    content.style.lineHeight = '1.6';
    content.innerHTML = '<p style="margin-bottom: 10px;">Dự án được tham khảo từ:</p>' +
        '<p><a href="https://github.com/ellisonleao/clumsy-bird/" target="_blank" style="color: #3498db; text-decoration: underline;">https://github.com/ellisonleao/clumsy-bird/</a></p>' +
        '<p style="margin-top: 15px;"><strong>Được sửa lại bởi ban lập trình CLB MPC</strong></p>';

    var closeBtn = document.createElement('button');
    closeBtn.textContent = 'ĐÓNG';
    closeBtn.style.display = 'block';
    closeBtn.style.margin = '20px auto 0';
    closeBtn.style.padding = '10px 30px';
    closeBtn.style.fontSize = '18px';
    closeBtn.style.border = '4px solid #fff';
    closeBtn.style.background = '#e74c3c';
    closeBtn.style.color = '#fff';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontFamily = 'monospace';
    closeBtn.style.fontWeight = 'bold';
    closeBtn.onclick = function () {
        document.body.removeChild(overlay);
    };

    modal.appendChild(title);
    modal.appendChild(content);
    modal.appendChild(closeBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
};
