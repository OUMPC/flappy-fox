# Changelog - Flappy Fox

## Các thay đổi so với bản gốc

### 🎨 Giao diện & Assets
- **Bird Animation**: Nâng cấp từ 3 frames lên 5 frames (425x60px)
- **Background Scroll**: Thêm parallax scrolling cho background, tốc độ chậm hơn ground 10 lần
- **Explosion Effect**: Thêm hiệu ứng nổ 15 frames khi va chạm (85x60px, scale 1.5x)

### 🎮 Gameplay
- **Physics mượt hơn**: Áp dụng velocity-based physics thay vì tween
  - Jump force: -8
  - Gravity: 0.5
  - Max velocity: 10
  - Rotation dựa theo velocity
- **Progressive Difficulty**: Tăng tốc độ theo điểm
  - Sau 10 điểm đầu tiên
  - Mỗi điểm thêm: +0.1 tốc độ pipes, +0.08 ground, +0.1 hit boxes

### 🏆 Hệ thống Online
- **API Integration**: Kết nối MockAPI để lưu điểm
  - URL: `https://64f5ca4d2b07270f705db559.mockapi.io/minigame`
  - Max 90 entries
  - Auto sync khi game over
- **Player System**: 
  - Nhập tên lần đầu (hoặc auto-gen Unknown-xxxxxx)
  - Lưu localStorage
  - Có thể đổi tên trong Account screen
- **Leaderboard**: 
  - Hiển thị tất cả players với scroll
  - Highlight player hiện tại
  - Top 3 có màu đặc biệt (vàng/bạc/đồng)
  - Footer hiển thị rank và điểm của player
- **Account Screen**: 
  - Xem thông tin cá nhân
  - Xem điểm kỷ lục từ API
  - Đổi tên

### 🖥️ UI/UX Improvements
- **Pixel-style buttons**: 
  - Giảm kích thước (150x40, font 18px)
  - Hover effects
  - 4 nút chính: TÀI KHOẢN, XẾP HẠNG, FULL, THÔNG TIN
- **Fullscreen support**: Toggle fullscreen mode
- **Info modal**: Thông tin về dự án và credits
- **Change name modal**: Đổi tên trực tiếp trong game
- **Bảng xếp hạng**:
  - Kích thước: 480x55vh (max 450px)
  - Custom scrollbar pixel style
  - Font size: 14px
  - Overflow handling cho 100+ players

### 🎵 Audio
- Giữ nguyên âm thanh gốc
- Xử lý autoplay browser policy

### 📱 Responsive
- Layout tối ưu cho nhiều kích thước màn hình
- Support cả touch và keyboard controls

## Tech Stack
- **Engine**: MelonJS
- **API**: MockAPI (REST)
- **Storage**: localStorage
- **Rendering**: Canvas 2D

## Cấu trúc code mới
```
js/
├── api.js          # API manager, Player manager, Modals
├── ui.js           # UI components (Buttons, Screens)
├── game.js         # Game initialization
├── entities/
│   ├── entities.js # Bird, Pipes, Ground, Explosion
│   └── HUD.js      # Score display, Background
└── screens/
    ├── title.js    # Main menu
    ├── play.js     # Gameplay
    └── gameover.js # Game over screen
```

## Build & Run
```bash
npm install
grunt           # Build
grunt connect   # Run dev server
```

Open browser at `http://localhost:8001/`
