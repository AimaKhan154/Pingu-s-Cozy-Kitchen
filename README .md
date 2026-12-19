# 🐧 Pingu's Cozy Kitchen

A cozy penguin cooking & winter baking game featuring **two playable versions** in one repository:

1. **Web Edition (Winter Cozy Baking Theme)** — Modernized React + TypeScript + HTML5 Canvas game with realistic tap-to-pour physics, animated whisking, an interactive brick hearth oven, finishing garnishes, and a persistent Pastry Journal.
2. **Original Python Edition (`pinguKictchen.py`)** — The original single-file procedural arcade game built in pure Python + Pygame.

---

<img width="959" height="404" alt="image" src="https://github.com/user-attachments/assets/0358729e-d187-47cf-84df-2a5d4ebd0435" />

<img width="957" height="406" alt="image" src="https://github.com/user-attachments/assets/d01004ba-f0e1-444c-a469-9ebe69bd1eaf" />

<img width="956" height="400" alt="image" src="https://github.com/user-attachments/assets/af26ff83-00f9-4988-8f1b-5304dae6a005" />

<img width="959" height="412" alt="image" src="https://github.com/user-attachments/assets/0b165cec-61ac-4411-884f-64cf2c57b021" />

<img width="959" height="397" alt="image" src="https://github.com/user-attachments/assets/40e48965-853d-48e1-bb8f-b0565d63e699" />

<img width="958" height="398" alt="image" src="https://github.com/user-attachments/assets/caab233a-cacc-474c-8ad7-26c1ae7bc5d4" />

<img width="959" height="392" alt="image" src="https://github.com/user-attachments/assets/cf652b3a-cfaf-4b82-9c2a-4d73321dded6" />



## Table of Contents

- [Screenshots (Original Pygame Edition)](#screenshots-original-pygame-edition)
- [Web Edition — Winter Cozy Baking](#web-edition--winter-cozy-baking)
  - [Web Features](#web-features)
  - [How to Play (Web)](#how-to-play-web)
  - [Levels (Web)](#levels-web)
  - [Ingredients (Web — 14 total)](#ingredients-web--14-total)
  - [Recipes (Web — 17 total)](#recipes-web--17-total)
  - [Scoring & Bonuses (Web)](#scoring--bonuses-web)
  - [Controls & Keyboard Shortcuts (Web)](#controls--keyboard-shortcuts-web)
  - [Running & Building the Web App](#running--building-the-web-app)
  - [Web Tech Stack](#web-tech-stack)
- [Music & Audio](#music--audio)
- [Original Python / Pygame Edition (`pinguKictchen.py`)](#original-python--pygame-edition-pingukictchenpy)
  - [Requirements & Installation (Python)](#requirements--installation-python)
  - [How to Run (Python)](#how-to-run-python)
  - [How to Play (Python)](#how-to-play-python)
  - [Levels (Python)](#levels-python)
  - [Ingredients & Recipes (Python)](#ingredients--recipes-python)
  - [Scoring & Controls (Python)](#scoring--controls-python)
  - [Audio (Python)](#audio-python)
  - [Code Architecture & Class Reference](#code-architecture--class-reference)
  - [Visual Systems](#visual-systems)
- [Unified Project Structure](#unified-project-structure)
- [Tips & Tricks](#tips--tricks)

---

## Screenshots (Original Pygame Edition)

<img width="1576" height="985" alt="Pingu's Cozy Kitchen screenshot 1" src="https://github.com/user-attachments/assets/e74ee4c0-7fcf-4e04-b8cd-6e3342a6382d" />
<img width="1572" height="967" alt="Pingu's Cozy Kitchen screenshot 2" src="https://github.com/user-attachments/assets/b19bcbc2-856a-4ffa-a513-ca7d602a14ee" />
<img width="1585" height="1000" alt="Pingu's Cozy Kitchen screenshot 3" src="https://github.com/user-attachments/assets/23ba11a3-ccb9-4de4-8fae-295eabe57653" />
<img width="1585" height="997" alt="Pingu's Cozy Kitchen screenshot 4" src="https://github.com/user-attachments/assets/88bd3a96-9623-4ed9-8ca4-d9befa3c2442" />

---

## Web Edition — Winter Cozy Baking

### Web Features

- **Winter Cozy Baking Theme**: Warm cream, oatmeal, and beige marble countertop styling with a snowy arched bakery window, soft ambient snowfall, birch ticket rail, and Chef Pingu reactions on desktop and mobile.
- **Realistic Tap-to-Pour Physics & Live Bowl Canvas** (`BakingBowlCanvas.tsx`):
  - **Flour & Cocoa** sift down with billowing dust puffs.
  - **Sugar** pours as sparkling granules.
  - **Milk, Cream, Vanilla & Honey** flow in glossy liquid ribbons with ripples and splashes.
  - **Eggs** crack open with separating shell halves and a falling golden yolk.
  - **Butter, Cream Cheese, Choco Chips, Strawberry, Mango & Boba Pearls** drop naturally and visibly accumulate inside the bowl alongside a clear **"In bowl:"** ingredient strip.
- **Interactive Cozy Brick Hearth Oven** (`OvenBakeModal.tsx`):
  - Click **Bake!**, the glowing **BAKE NOW!** button on any ready ticket, or **Open Oven →** (unmixed bowls auto-whisk first).
  - Ticket timers pause while baking. Watch the pastry rise and brown inside the oven window, pull it inside the **Golden Zone (+50% pts)**, and optionally add a 1-tap finishing garnish (**Snow Sugar**, **Cinnamon**, **Honey**, or **Winter Stars** for **+10 pts**).
- **Order-Flexible Matching & Streak Bonuses**:
  - Pour ingredients in *any* order to match a ticket, or match the numbered slip order for a **+15% Neat Order Bonus**.
  - **Warm Cocoa Rush**: Every **3× streak** adds **+5s** to the level clock and **+6s** to all active tickets.
- **Baker's Recipe Book & Pastry Journal** (`RecipeBookModal.tsx`):
  - Pauses timers while browsing unlocked/locked recipes, tracks `Baked ×N` counts per recipe, and displays total discovered recipes (`X / 17`).
- **Saved Progress**: Uses `localStorage` (`pingu_kitchen_records_v1`) to save your all-time best score, best streak, total pastries baked, and per-recipe baked counts.
- **Responsive Design**: Compact mobile-friendly layout keeping tickets, bowl, **Undo**, **Clear**, **Whisk**, **Bake!**, and the pantry shelf usable across desktop, tablet, and phone screens.

### How to Play (Web)

1. **Pick a slip** hanging on the pale birch rail at the top.
2. **Tap ingredients** on the ceramic jar pantry shelf to pour them into the bowl.
3. **Whisk** (optional—clicking Bake will auto-whisk if needed) to swirl your batter smooth.
4. **Click Bake!** (or click **BAKE NOW!** right on the matching ticket) to open the Cozy Brick Hearth Oven.
5. **Pull from Oven** inside the **Golden Zone**, pick an optional finishing garnish, and click **Serve Warm!**

**Losing Conditions**
- **5 expired orders** in a single level → Shift Over
- **Time runs out** before reaching the level's score goal → Shift Over

### Levels (Web)

| Level | Duration | Score Goal | Title | Fails Reset? |
|-------|----------|-----------|-------|--------------|
| 1 | 90 sec | 90 pts | Cozy Apprentice | Yes |
| 2 | 100 sec | 190 pts | Pastry Helper | Yes |
| 3 | 105 sec | 320 pts | Hearth Baker | Yes |
| 4 | 110 sec | 480 pts | Snowflake Patissier | Yes |
| 5 | 120 sec | 680 pts | Master Winter Chef | Yes |

### Ingredients (Web — 14 total)

| Name | Unlocks | Pour Style | Action Label |
|------|---------|------------|--------------|
| Flour | Lv 1 | Powder (dust puffs) | Sack |
| Sugar | Lv 1 | Granule (sparkles) | Jar |
| Milk | Lv 1 | Liquid (stream + ripples) | Pitcher |
| Egg | Lv 1 | Egg crack (shell halves + yolk) | Crack |
| Butter | Lv 1 | Solid slice | Slice |
| Choco Chips | Lv 1 | Solid scatter | Scoop |
| Cream | Lv 2 | Liquid | Pour |
| Vanilla | Lv 2 | Liquid | Drop |
| Strawberry | Lv 2 | Solid scatter | Toss |
| Cocoa | Lv 3 | Powder (dust puffs) | Sift |
| Mango | Lv 3 | Solid scatter | Toss |
| Honey | Lv 3 | Liquid drizzle | Drizzle |
| Cream Cheese | Lv 4 | Solid dollop | Dollop |
| Boba Pearls | Lv 4 | Solid scatter | Scoop |

### Recipes (Web — 17 total)

| Pastry | Unlocks | Stars | Time | Ingredients |
|--------|---------|-------|------|-------------|
| Shortbread | Lv 1 | ⭐ | 30s | Flour, Butter, Sugar |
| Pancake Batter | Lv 1 | ⭐ | 30s | Flour, Milk, Egg |
| Choco Cookies | Lv 1 | ⭐⭐ | 36s | Flour, Butter, Sugar, Choco Chips |
| Sugar Cookies | Lv 1 | ⭐⭐ | 35s | Flour, Sugar, Butter, Egg |
| Berry Cupcake | Lv 2 | ⭐⭐ | 36s | Flour, Egg, Cream, Strawberry |
| Vanilla Cake | Lv 2 | ⭐⭐ | 35s | Flour, Sugar, Milk, Vanilla |
| Buttercream | Lv 2 | ⭐⭐ | 34s | Butter, Sugar, Cream, Vanilla |
| Berry Crepe | Lv 2 | ⭐⭐ | 36s | Flour, Milk, Egg, Strawberry |
| Cocoa Cake | Lv 3 | ⭐⭐ | 36s | Flour, Cocoa, Milk, Sugar |
| Fudge Brownie | Lv 3 | ⭐⭐⭐ | 38s | Flour, Butter, Cocoa, Choco Chips |
| Mango Tart | Lv 3 | ⭐⭐ | 36s | Flour, Butter, Mango, Cream |
| Honey Biscuit | Lv 3 | ⭐⭐ | 35s | Flour, Butter, Honey, Egg |
| Cheesecake | Lv 4 | ⭐⭐⭐ | 38s | Cream Cheese, Sugar, Egg, Cream |
| Boba Muffin | Lv 4 | ⭐⭐ | 36s | Flour, Milk, Boba Pearls, Sugar |
| Choco Truffle | Lv 4 | ⭐⭐⭐ | 38s | Cocoa, Butter, Cream, Choco Chips |
| Winter Gateau | Lv 5 | ⭐⭐⭐ | 40s | Flour, Cocoa, Cream, Strawberry |
| Royal Custard | Lv 5 | ⭐⭐⭐ | 38s | Milk, Egg, Honey, Vanilla |

> **Tip:** Ingredients match in *any* order, and matching the listed slip order earns a **+15% Neat Order Bonus**.

### Scoring & Bonuses (Web)

| Action / Modifier | Effect |
|-------------------|--------|
| Base bake score | `stars × 20 × (0.65 + time_remaining_ratio)` |
| Perfect Golden Bake (`50%–84%`) | `×1.5` points |
| Soft & Gooey Bake (`< 50%`) | `×1.1` points |
| Extra Toasty Bake (`> 84%`) | `×1.0` points |
| Exact / Neat Order | `×1.15` points |
| Streak Combo (`≥ 2×`) | `×(1 + combo × 0.2)` |
| Finishing Garnish | `+10` flat points |
| Warm Cocoa Rush (every `3×` streak) | `+5s` level clock & `+6s` on all active tickets |
| Wrong Bake / Expired Slip | Resets streak; expired slips add +1 fail |

### Controls & Keyboard Shortcuts (Web)

| Input | Action |
|-------|--------|
| Tap / Click Ingredient | Pour ingredient into ceramic bowl |
| Tap / Click Ready Ticket (`BAKE NOW!`) | Whisk (if needed) & open the hearth oven |
| `Enter` / `Space` | Start game, whisk/open oven, pull & serve pastry, or advance level |
| `X` | Whisk ingredients smoothly |
| `Backspace` / `Z` | Undo last poured ingredient |
| `C` | Clear the bowl |
| `P` / `Esc` | Pause / Resume (or close Recipe Book) |
| `R` | Restart current level |
| `M` | Mute / Unmute audio |

### Running & Building the Web App

**Prerequisite:** [Node.js](https://nodejs.org/) v18+

```bash
npm install     # Install dependencies
npm run dev     # Start dev server on http://localhost:3000
npm run lint    # Type-check with TypeScript (tsc --noEmit)
npm run build   # Build production bundle into dist/
npm run preview # Preview the production build locally
```

### Web Tech Stack

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4**
- **HTML5 Canvas** (pouring physics, bowl layers, whisking, oven baking, falling snow)
- **Web Audio API** + MP3 soundtrack playback
- **Lucide React** icons

---

## Music & Audio

Both versions automatically play the bundled soundtrack **`Penguins Parade on the Frozen Shore.mp3`** (copied to `/public/penguin_parade.mp3` for the web build). If the MP3 is unavailable, both editions fall back seamlessly to a **procedural pentatonic café loop** (80 BPM, 8 bars, melody + soft bass).

### Synthesized Sound Effects (Web)
- **Flour / Cocoa / Sugar**: Filtered noise soft pour
- **Milk / Cream / Vanilla / Honey**: Bubbling liquid pour
- **Egg**: Crisp shell tap + crackle + yolk plop
- **Solids (Butter, Chips, Berries)**: Soft ceramic drop plop
- **Whisk**: Rhythmic swirling hiss
- **Oven Open / Pull / Golden Sparkle / Cocoa Rush / Combo / Level Up**: Warm latches, chimes, bells, and ascending major chords

### Synthesized Sound Effects (Python)
`pop` (add ingredient), `ok` (major chord serve), `combo` (4-note chord), `wrong` (low descending tone), `expire` (mid descending tone), `lvl` (ascending arpeggio), and `click` (button tick).

---

## Original Python / Pygame Edition (`pinguKictchen.py`)

The original single-file arcade cooking game (~1,600 lines) is preserved intact in the repository root. Every visual element, icon, animation, and fallback sound is generated procedurally in pure Python with no required external assets.

### Requirements & Installation (Python)

- **Python 3.8+**
- **Pygame**

```bash
pip install pygame
```

### How to Run (Python)

```bash
python pinguKictchen.py
```

Opens at **1280 × 780** (resizable). Automatically looks for:
- `Penguins Parade on the Frozen Shore.mp3`
- `penguin_parade.mp3` (fallback)
- `penguin_parade.wav` (fallback)

### How to Play (Python)

```text
┌─────────────────────────────────────────────┐
│  INCOMING ORDERS (top)         HUD (right)  │
├──────────┬──────────────────────────────────┤
│          │                                  │
│ INGREDS  │        ORDER CARDS               │
│  (left)  │                                  │
│          │                                  │
│          │      MIXING BOWL (centre)        │
│          │      [SERVE ▲]  [✕ clear]        │
└──────────┴──────────────────────────────────┘
```

1. **Read an order card** at the top (dish name, numbered ingredients, countdown ring).
2. **Click ingredients** on the left panel in the **exact order** shown.
3. **Click SERVE** when your bowl matches an order.
4. **Click ✕** to undo the last ingredient added.
5. Clear all 5 levels to reach the animated **YOU WIN!** end screen.

### Levels (Python)

| Level | Duration | Score Target | Title | Fails Reset? |
|-------|----------|--------------|-------|--------------|
| 1 | 60 sec | 80 pts | Apprentice Chef 🐣 | Yes |
| 2 | 70 sec | 180 pts | Sous Chef 🐧 | Yes |
| 3 | 75 sec | 320 pts | Head Chef 🎩 | Yes |
| 4 | 80 sec | 500 pts | Master Chef ⭐ | Yes |
| 5 | 90 sec | 750 pts | Legendary Pingu 👑 | Yes |

### Ingredients & Recipes (Python)

#### Ingredients (14 total)

| Name | Unlocks | Colour |
|------|---------|--------|
| Salmon | Lv 1 | Coral |
| Rice | Lv 1 | Light blue |
| Avocado | Lv 1 | Green |
| Ice | Lv 1 | Cyan |
| Mango | Lv 2 | Amber |
| Cream | Lv 2 | Cream |
| Boba | Lv 2 | Brown |
| Chocolate | Lv 3 | Dark brown |
| Shrimp | Lv 3 | Orange |
| Seaweed | Lv 3 | Dark green |
| Cheese | Lv 4 | Yellow |
| Squid | Lv 4 | Purple |
| Strawberry | Lv 5 | Red/pink |
| Krill | Lv 5 | Crimson |

#### Recipes (17 total — exact order required)

| Dish | Unlocks | Stars | Time | Ingredients |
|------|---------|-------|------|-------------|
| Poke Bowl | Lv 1 | ⭐ | 18s | Salmon → Rice → Avocado |
| Salmon Chill | Lv 1 | ⭐ | 15s | Salmon → Rice → Ice |
| Avo Chill | Lv 1 | ⭐ | 14s | Avocado → Ice → Rice |
| Mango Shake | Lv 2 | ⭐ | 16s | Mango → Cream → Ice |
| Bubble Tea | Lv 2 | ⭐ | 15s | Boba → Cream → Ice |
| Mango Cream | Lv 2 | ⭐⭐ | 18s | Mango → Cream → Boba |
| Avo Bowl | Lv 2 | ⭐⭐ | 19s | Avocado → Rice → Mango |
| Sushi Bowl | Lv 3 | ⭐⭐ | 20s | Salmon → Rice → Seaweed |
| Choco Dream | Lv 3 | ⭐⭐ | 18s | Choco → Cream → Boba |
| Ramen Bowl | Lv 3 | ⭐⭐ | 22s | Shrimp → Seaweed → Rice |
| Protein Bowl | Lv 3 | ⭐⭐⭐ | 25s | Salmon → Avocado → Shrimp → Rice |
| Ice Cream | Lv 4 | ⭐⭐ | 16s | Cream → Choco → Ice |
| Cheese Ramen | Lv 4 | ⭐⭐⭐ | 24s | Cheese → Shrimp → Seaweed → Rice |
| Squid Ink | Lv 4 | ⭐⭐ | 20s | Squid → Seaweed → Rice |
| Milkshake | Lv 5 | ⭐⭐ | 16s | Cream → Strawberry → Ice |
| Mocktail | Lv 5 | ⭐⭐⭐ | 22s | Mango → Strawberry → Cream → Ice |
| Polar Plate | Lv 5 | ⭐⭐⭐ | 26s | Salmon → Krill → Squid → Seaweed |

### Scoring & Controls (Python)

- **Correct serve:** `stars × 20 × (0.5 + time_remaining_ratio)`
- **Combo multiplier (`combo ≥ 2`):** `base_pts × (1 + combo × 0.25)`
- **Wrong serve / Expired order:** 0 pts, combo resets (+1 fail on expiration; 5 fails = Game Over)
- **Controls:** **Left Click** (ingredient / SERVE / ✕ undo), **R** (restart from Lv 1), **ESC** (quit)

### Code Architecture & Class Reference

`pinguKictchen.py` is structured into clean sections running at **60 FPS**:

- **Init, Music Loader, Helpers & Palette**: Pygame setup, MP3 loader with procedural BGM fallback, math helpers (`lerp`, `clamp`, `lerp_color`), font fallback chain.
- **Draw Primitives & Sound Generation**: `draw_glass()`, `draw_ring()`, `draw_btn()`, `glow_dot()`, `_sine_buf()`, `_chord_buf()`, `_bgm_buf()`, `sfx()`.
- **Data & Procedural Assets**: `INGREDIENTS[]`, `RECIPES[]`, `IMAP{}`, cached procedural icons (`ICONS` 44px, `ICONS_SM` 26px), baked gradient background (`BG_SURF`).
- **`Game`**: Central controller tracking `score`, `level`, `level_score_start`, `GAME_DUR`, `game_t`, `failed_count`, `combo`, `stars_earned`, `level_complete`, `orders` (max 4), `bowl`, and `LEVEL_CONFIG`.
- **`Penguin`**: Procedural animated mascot with `react_happy()`, `react_sad()`, outfit band colors per level (0–4), random blinking, and idle sine bobbing.
- **`OrderCard`**: Customer slip with countdown ring, slide-in animation, and fade-out state flags (`done`, `failed`).
- **`IngBtn`**: Ingredient button with hover/press/locked states.
- **`EndScreen`**: Full-screen animated win/lose screen with rainbow headline, grade (`S / A / B / C / D`), floating symbols, side penguins, and restart prompt.
- **`Aurora`, `Stars`, `Snowflake`**: Lightweight atmospheric layers (`Aurora` redraws every 6 frames).
- **`Particle`, `FloatText`, `DropAnim`**: Gravity bursts, rising score/combo labels, and arc-path ingredient drop animations.

### Visual Systems

- **Glass Panels**: Frosted `SRCALPHA` rounded rectangles with optional borders and glows.
- **Procedural Icons**: Hand-coded Pygame primitive shapes rendered once at startup and cached.
- **Baked Background**: Pre-rendered vertical gradient surface blitted first each frame.

---

## Unified Project Structure

```text
├── README.md                                 # Complete unified documentation (web + Python)
├── index.html                                # Web entry HTML & fonts (Fredoka, Plus Jakarta Sans)
├── package.json                              # Web dependencies and npm scripts
├── vite.config.ts                            # Vite config + static asset copy plugin
├── tsconfig.json                             # TypeScript configuration
├── metadata.json                             # App metadata
├── public/
│   └── penguin_parade.mp3                    # Web soundtrack file
├── src/
│   ├── main.tsx                              # React root mount
│   ├── App.tsx                               # Main two-tier winter bakery stage & HUD
│   ├── index.css                             # Tailwind CSS v4 & cozy cream/beige tokens
│   ├── assets/images/                        # Bakery window, marble counter & Chef Pingu art
│   ├── game/
│   │   ├── data.ts                           # 14 baking ingredients, 17 recipes, 5 levels
│   │   ├── audio.ts                          # MP3 soundtrack + Web Audio kitchen SFX
│   │   └── usePinguGame.ts                   # Game state machine, oven flow, cocoa rush & records
│   └── components/
│       ├── AmbientLayer.tsx                  # Soft falling snow canvas
│       ├── BakingBowlCanvas.tsx              # Pouring physics, accumulation, whisking & steam
│       ├── PrepCounterStation.tsx            # Undo, Clear, Whisk, Bake! & "In bowl:" strip
│       ├── PantryDock.tsx                    # Responsive tap-to-pour ceramic jar shelf
│       ├── OrderTicket.tsx                   # Order slips with clickable BAKE NOW! trigger
│       ├── OvenBakeModal.tsx                 # Interactive brick hearth oven & garnish picker
│       ├── PinguCompanion.tsx                # Animated Chef Pingu & speech bubble
│       ├── RecipeBookModal.tsx               # Recipe Book & persistent Pastry Journal
│       ├── GameOverlays.tsx                  # Title, Pause, Level Complete & Summary screens
│       └── IngredientIcon.tsx                # Custom SVG icons for all 14 baking ingredients
├── pinguKictchen.py                          # Original Python/Pygame arcade game (preserved)
└── Penguins Parade on the Frozen Shore.mp3   # Original soundtrack source file
```

---

## Tips & Tricks

- **Speed matters**: Baking and serving quickly while more time remains boosts your score multiplier.
- **Aim for the Golden Zone (Web)**: Pulling pastries out between `50%–84%` grants a **+50% Golden Bake** multiplier, and adding a garnish adds another **+10 pts**.
- **Chase the 3× streak (Web)**: Every 3rd consecutive pastry triggers a **Warm Cocoa Rush** (`+5s` level time, `+6s` on active slips).
- **Use Undo instead of Clear**: Removing only the last ingredient saves precious time and keeps you on track.
- **Watch urgent slips**: Ticket borders turn red when time is almost up—prioritize those first.
- **Fail counter resets per level**: Clear the level goal and your missed-order hearts refresh for the next stage.

---

*Made with 🐧, warm ovens, and lots of love — in both Python/Pygame and React/TypeScript.*

