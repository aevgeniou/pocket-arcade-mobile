# 🕹️ Pocket Arcade Mobile

A unified **2D Mobile Handheld PWA Game Engine & Arcade Monorepo** built with strict TypeScript, immutable state architecture, HTML5 Canvas, and Web Audio 8-bit synthesis.

## Included Games

### 1. ⚡ Pocket Monsters Mobile (`games/pocket-monsters/`)
* **Overworld Exploration:** 16×16 Sunleaf Town & Route 1 tilemap with smooth grid interpolation, buildings, water, signs, Healing Pad, and Monster Mart.
* **Turn-Based 1v1 Battles:** STAB & Elemental Type Effectiveness (`Fire`, `Water`, `Grass`, `Electric`, `Normal`), status conditions (`Burn`, `Poison`, `Paralyze`), HP-draining moves (`Mega Drain`), and Monster Ball capture math.
* **Evolutions & Bosses:** Starters evolve at Level 7 (*Embercub → Pyroclaw*, *Aquafin → Hydroray*, *Leafsprout → Floravine*, *Voltmouse → Stormtail*). Challenge **Arena Champion Blaze** for the Flame Badge!

### 2. ⚔️ Pocket Survivors Mobile (`games/pocket-survivors/`)
* **Wave Arena Roguelite:** Continuous 360° movement with Dash invulnerability (`A` / `Space`) and escalating monster & Boss waves.
* **Auto-Firing Elemental Weapons & Lv.4 Evolutions:**
  * 🔥 *Ember Fireball* → **★ Inferno Nova** (3-way spread)
  * ⚡ *Volt Shockwave* → **★ Thunder Sanctuary** (expanded storm aura)
  * 💧 *Aqua Orbiters* → **★ Maelstrom Vortex** (6 orbiting water blades)
  * 🌿 *Razor Vine Whip* → **★ Solar Beam Lash** (dual-direction piercing lash)
* **Permanent Meta-Progression Shop:** Bank Gold across runs to permanently upgrade **Might**, **Armor**, **Haste**, and **Greed**.

## Quick Start

```bash
# Run all unit tests across both games
npm test

# Start the unified local server at http://localhost:3000
npm run dev

# After editing src/, rebuild both games' public/main.js (Node 22.13+)
npm run build
```

Or open `index.html` directly in any desktop or mobile browser (also works out-of-the-box on **GitHub Pages**!).
