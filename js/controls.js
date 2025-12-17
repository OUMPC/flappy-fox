// Game Controls - Fullscreen and Sound Toggle
(function () {
    'use strict';

    // Khởi tạo controls khi DOM ready
    function initControls() {
        // Container cho các nút control
        var controlsContainer = document.createElement('div');
        controlsContainer.id = 'game-controls';
        controlsContainer.style.position = 'fixed';
        controlsContainer.style.top = '10px';
        controlsContainer.style.left = '10px';
        controlsContainer.style.zIndex = '10000';
        controlsContainer.style.display = 'flex';
        controlsContainer.style.gap = '10px';

        // Fullscreen Button
        var fullscreenBtn = document.createElement('button');
        fullscreenBtn.id = 'fullscreen-btn';
        fullscreenBtn.className = 'control-btn';
        fullscreenBtn.innerHTML = '⛶'; // Fullscreen icon
        fullscreenBtn.title = 'Fullscreen';
        fullscreenBtn.onclick = toggleFullscreen;

        // Sound Toggle Button
        var soundBtn = document.createElement('button');
        soundBtn.id = 'sound-btn';
        soundBtn.className = 'control-btn';
        soundBtn.innerHTML = game.data.muted ? '🔇' : '🔊';
        soundBtn.title = 'Toggle Sound';
        soundBtn.onclick = toggleSound;

        controlsContainer.appendChild(fullscreenBtn);
        controlsContainer.appendChild(soundBtn);
        document.body.appendChild(controlsContainer);

        // Lắng nghe thay đổi fullscreen
        document.addEventListener('fullscreenchange', updateFullscreenButton);
        document.addEventListener('webkitfullscreenchange', updateFullscreenButton);
        document.addEventListener('mozfullscreenchange', updateFullscreenButton);
        document.addEventListener('MSFullscreenChange', updateFullscreenButton);
    }

    // Toggle Fullscreen
    function toggleFullscreen() {
        if (!document.fullscreenElement && !document.webkitFullscreenElement &&
            !document.mozFullScreenElement && !document.msFullscreenElement) {
            // Enter fullscreen
            var elem = document.documentElement;
            if (elem.requestFullscreen) {
                elem.requestFullscreen();
            } else if (elem.webkitRequestFullscreen) {
                elem.webkitRequestFullscreen();
            } else if (elem.mozRequestFullScreen) {
                elem.mozRequestFullScreen();
            } else if (elem.msRequestFullscreen) {
                elem.msRequestFullscreen();
            }
        } else {
            // Exit fullscreen
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        }
    }

    // Update fullscreen button icon
    function updateFullscreenButton() {
        var btn = document.getElementById('fullscreen-btn');
        if (btn) {
            var isFullscreen = document.fullscreenElement || document.webkitFullscreenElement ||
                document.mozFullScreenElement || document.msFullscreenElement;
            btn.innerHTML = isFullscreen ? '⛶' : '⛶';
            btn.title = isFullscreen ? 'Exit Fullscreen' : 'Fullscreen';
        }
    }

    // Toggle Sound
    function toggleSound() {
        game.data.muted = !game.data.muted;
        var btn = document.getElementById('sound-btn');

        if (game.data.muted) {
            me.audio.disable();
            if (btn) btn.innerHTML = '🔇';
        } else {
            me.audio.enable();
            if (btn) btn.innerHTML = '🔊';
        }
    }

    // Khởi tạo khi trang load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initControls);
    } else {
        initControls();
    }
})();
