
# 🏎️ NEON DRIFT – MIDNIGHT RUSH

![Version](https://img.shields.io/badge/Version-1.3-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Platform](https://img.shields.io/badge/Platform-Web-purple)
![Developer](https://img.shields.io/badge/Developer-TM%20Studios-00F5FF)

A fast-paced, cyberpunk-inspired HTML5 arcade racing game featuring drifting, nitro boosts, traffic avoidance, customizable vehicles and challenging missions.

**Developed by TM Studios.**

## 🎮 Game Features

- Three exciting game modes
- Eight unlockable sports cars
- Four neon-inspired environments
- Twenty progressively challenging drift missions
- Arcade drift physics and nitro mechanics
- Vehicle customization and performance upgrades
- Dynamic traffic and collision detection
- Daily challenges and login rewards
- Twenty unlockable achievements
- Local high-score leaderboard
- Desktop and mobile touch controls
- Procedurally generated graphics and audio

## 🏁 Game Modes

| Mode | Description |
|------|-------------|
| Endless Rush | Survive traffic and achieve the highest possible score. |
| Time Attack | Reach checkpoints before the timer expires. |
| Drift Challenge | Complete 20 missions by chaining drifts and achieving target scores. |

## 🚗 Unlockable Vehicles

1. Street Phantom
2. Neon Viper
3. Shadow GT
4. Thunder X
5. Midnight Fury
6. Ghost R
7. Cyber Demon
8. Apex Legend

## 🌆 Environments

- Neon City
- Midnight Highway
- Cyber Desert
- Rainy Downtown

## 🎹 Controls

### Desktop

| Key | Action |
|-----|--------|
| W / Up Arrow | Accelerate |
| S / Down Arrow | Brake |
| A / Left Arrow | Steer left |
| D / Right Arrow | Steer right |
| Spacebar | Drift |
| Shift | Nitro boost |
| P / Escape | Pause |

### Mobile

- Automatic acceleration
- Touch steering buttons
- Brake button
- Drift button
- Nitro button
- Pause button

Landscape orientation is recommended.

## 🛠️ Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Canvas API
- Web Audio API
- LocalStorage
- CrazyGames HTML5 SDK v3

## 🚀 Getting Started

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` in your browser.

Alternatively, start a local development server:

```bash
python -m http.server 8000
```

Visit `http://localhost:8000` in your browser.

No backend server, external framework or installation is required for standalone gameplay.

## 📂 Project Structure

```text
neon-drift/
├── index.html
├── css/
│   └── style.css
└── js/
    ├── main.js
    ├── game.js
    ├── physics.js
    ├── player.js
    ├── traffic.js
    ├── environment.js
    ├── particles.js
    ├── audio.js
    ├── ui.js
    ├── input.js
    ├── storage.js
    ├── ads.js
    └── crazygames-sdk.js
```

## 🌐 CrazyGames SDK Integration

The game includes support for:

- SDK initialization
- Gameplay start and stop events
- Loading events
- Data Module progress saving
- Platform audio muting
- Rewarded advertisements
- Optional crash revival
- Midgame advertisements
- LocalStorage fallback

Advertisement availability is controlled by CrazyGames. Standalone gameplay remains playable without the SDK.

## ⚡ Performance Optimization

- Fixed-timestep physics
- RequestAnimationFrame rendering
- Object pooling
- Cached vehicle graphics
- Adaptive rendering quality
- Lightweight architecture
- Responsive gameplay interface

## 🧪 Quality Assurance

The project has undergone automated Chromium testing covering gameplay, controls, persistence, SDK integration and advertisement handling.

Real platform advertisement delivery and cross-browser compatibility require additional verification.

## 📌 Development Status

Version 1.3 — CrazyGames submission build.

Publishing approval is pending.

## 👨‍💻 Developer

**TM Studios**

Developed by Tapash Ranjan Mishra.

## 📜 License

Copyright © 2026 TM Studios.

All rights reserved.

---

**Own the night. Master the drift. Survive the midnight rush.**
