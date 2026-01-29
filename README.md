# 🚀 Digital Frontier: Multi-Game Modular Hub

Digital Frontier is a high-performance, mobile-responsive 2D gaming ecosystem built with **React**, **PixiJS**, and **GSAP**. It features a centralized hub architecture where players can access multiple independent games, track progress, and customize gameplay settings.

---

## 🛠 Tech Stack

* **Framework:** [React.js](https://reactjs.org/) (UI & Component Architecture)
* **Game Engine:** [PixiJS](https://pixijs.com/) (WebGL 2D Rendering)
* **State Management:** [Zustand](https://github.com/pmndrs/zustand) (Persistent progress & global settings)
* **Animations:** [GSAP](https://greensock.com/gsap/) (Splash sequences & physics-based UI transitions)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/) (Responsive HUDs and Menus)
* **Physics:** [Matter.js](https://brm.io/matter-js/) (Used in VectorCyclist for rigid body dynamics)

---

## 🎮 The Games

### 1. 🤖 Infinity Quest (Platformer)
* **Character:** Refined Robot SVG.
* **Gameplay:** Classic precision platforming across complex, tiered levels.
* **Mechanics:** Variable jump heights and gravity-based movement.

### 2. 🚀 Neon Runner (Procedural)
* **Character:** Rocket SVG.
* **Gameplay:** Infinite horizontal survival.
* **Mechanics:** Procedural obstacle generation that increases in speed over time.

### 3. 🛡️ Neon Shooter (Cyberpunk Survival)
* **Character:** Vigilante Tank.
* **Gameplay:** Top-down 360-degree combat.
* **Mechanics:** Swarming AI nanobots and power-up collection system.

### 4. 🏍️ Vector Cyclist (Physics Stunt)
* **Character:** Neon Stunt Bike.
* **Gameplay:** Hill-climb and stunt balance.
* **Mechanics:** Mid-air rotation and physics-based landing rewards.

---

## 🏗 Modular Architecture

The project uses a **Global Store** pattern to ensure seamless transitions between the hub and individual engines:

```javascript
// Example: useGameStore.js logic
- persistent storage (localStorage)
- unlockedLevels: { platformer: [1, 2], runner: [1], ... }
- highScores: { shooter: 4500, ... }
- settings: { sensitivity: 0.5, volume: 1.0 }
