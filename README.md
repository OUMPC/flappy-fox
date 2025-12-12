Flappy Fox
===========

A MelonJS-based Flappy Bird clone with online leaderboard and enhanced gameplay.

![Flappy Fox Gameplay](http://i.imgur.com/Slbvt65.png)

## ✨ Features

- 🎮 **Smooth Physics**: Velocity-based movement with natural acceleration
- 📈 **Progressive Difficulty**: Speed increases after 10 points
- 🏆 **Online Leaderboard**: Compete with players worldwide
- 💥 **Visual Effects**: Explosion animations on collision
- 🎨 **Pixel Art Style**: Custom UI with retro aesthetics
- 📱 **Responsive Design**: Works on desktop and mobile
- 🔊 **Sound Effects**: Audio feedback for actions

## 🎯 How to Play

- **Space / Click**: Fly up
- **M**: Toggle sound
- Avoid pipes and try to get the highest score!

## 🚀 Quick Start

### Prerequisites
- [Node.js](http://nodejs.org/download/)
- [Grunt](http://gruntjs.com/)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd clumsy-bird

# Install dependencies
npm install

# Build the project
grunt

# Run development server
grunt connect
```

Open your browser at `http://localhost:8001/`

## 🎮 Game Features

### Online Leaderboard
- Real-time score syncing via API
- Top 90 players tracked
- View your rank and stats
- Change your player name anytime

### Gameplay Mechanics
- **5-frame bird animation** for smooth visuals
- **Parallax scrolling background**
- **Progressive speed increase** after 10 points
- **Explosion effects** on collision
- **Responsive controls** for keyboard and touch

## 🛠️ Build Commands

```bash
grunt              # Build production files
grunt connect      # Start dev server
grunt clean        # Clean build directory
grunt jshint       # Lint JavaScript files
```

## 📁 Project Structure

```
clumsy-bird/
├── data/
│   ├── img/       # Game sprites and images
│   ├── sfx/       # Sound effects
│   └── bgm/       # Background music
├── js/
│   ├── api.js     # API and player management
│   ├── ui.js      # UI components and screens
│   ├── game.js    # Game initialization
│   ├── entities/  # Game entities (Bird, Pipes, etc.)
│   └── screens/   # Game screens (Title, Play, GameOver)
├── build/         # Compiled JavaScript
└── index.html     # Entry point
```

## 🎨 Customization

See [CUSTOMIZING.md](CUSTOMIZING.md) for details on how to modify graphics, sounds, and gameplay.

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed list of changes from the original version.

## 🙏 Credits

**Developed by**: Ban Lập Trình CLB MPC

**Based on**: [Clumsy Bird](https://github.com/ellisonleao/clumsy-bird/) by Ellison Leão

**Original Project**: A MelonJS implementation of Flappy Bird

### Technologies Used
- [MelonJS](http://melonjs.org/) - Game engine
- [MockAPI](https://mockapi.io/) - Backend API
- [Grunt](https://gruntjs.com/) - Build tool

## 📄 License

MIT License - See original project for details

---

**Original Project**: https://github.com/ellisonleao/clumsy-bird/

For more games using this codebase, check out the [Games Wiki](https://github.com/ellisonleao/clumsy-bird/wiki/Games-using-clumsy-bird-code)
