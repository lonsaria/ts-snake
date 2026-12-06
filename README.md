# Snake Game

A classic Snake game built with **TypeScript**, **Vite** and the Canvas 2D API.

## Features

- Grid-based snake with wrap-around board edges.
- Snake speed increases as it eats.
- Current score and best score update as food is collected; the best score lasts until the page is reloaded.
- Pause, restart, win and game-over states.
- Snake body rendered as a head-to-tail color ramp.
- Colors are read from CSS custom properties, so the canvas follows the site theme.
- Light and dark palettes chosen with `prefers-color-scheme`, applied at runtime.
- The canvas scales down to fit narrow screens and stays crisp on HiDPI displays.

## Project Structure

```
├── public/
│   └── favicon.svg              # Snake-themed SVG favicon
├── src/
│   ├── assets/
│   │   └── styles/
│   │       ├── _reboot.scss     # Reset and base typography
│   │       ├── _root.scss       # Design tokens, including --game-* colors
│   │       ├── _site.scss       # Page layout
│   │       ├── _score-board.scss # Score board styles
│   │       ├── _game.scss       # Canvas styles
│   │       └── styles.scss      # Entry that imports the partials
│   ├── game/
│   │   ├── game.ts              # Game loop and state machine
│   │   ├── game.test.ts         # Score behavior tests
│   │   ├── input.ts             # Keyboard input mapped to game intents
│   │   ├── snake.ts             # Snake body, movement and collisions
│   │   ├── food.ts              # Food placement and full-board detection
│   │   ├── renderer.ts          # Canvas drawing and cached grid
│   │   ├── theme.ts             # Reads --game-* tokens into a Palette
│   │   ├── color.ts             # Hex parsing and color ramp generation
│   │   └── *.test.ts            # Unit tests for the game modules
│   ├── main.ts                  # Application entry point
│   └── types.ts                 # Shared types (Point, Direction, Palette, InputIntent)
├── index.html                   # HTML shell (canvas: 400x400)
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript compiler options
├── package.json                 # Dependencies and scripts
├── oxlintrc.json                # Linter rules
└── .oxfmtrc.json                # Formatter rules
```

### Directory Descriptions

- **`public/`** — Static assets served as-is.
- **`src/game/`** — Game logic and rendering. `Game` owns the loop, state machine and in-memory score/best score, delegates movement to `Snake`, placements to `Food`, drawing to `Renderer`, and keyboard handling to `InputController`.
- **`src/game/theme.ts`** — Typed adapter between CSS and canvas. Canvas cannot resolve `var(--token)`, so the palette is read once with `getComputedStyle` and passed to the renderer.
- **`src/assets/styles/`** — Modular SCSS. `_root.scss` holds the tokens, including the game palette: `--game-grid`, `--game-food`, `--game-snake-head`, `--game-snake-tail`, `--game-text`, `--game-danger`, `--game-success`. The dark variants live in a `prefers-color-scheme: dark` block.
- **`src/main.ts`** — Validates the game elements, starts the game, updates the score board and re-applies the palette when `prefers-color-scheme` changes.

## Controls

| Key                  | Action                          |
| -------------------- | ------------------------------- |
| Arrow keys or `WASD` | Change direction                |
| `P` or `Esc`         | Pause / resume                  |
| `Space` or `Enter`   | Restart after game over or win  |

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 8)

### Installation

```bash
npm install
```

### Scripts

| Command              | Description                                                              |
| -------------------- | ------------------------------------------------------------------------ |
| `npm run dev`        | Start the Vite development server                                        |
| `npm run build`      | Type-check and build for production (outputs to `dist/`)                 |
| `npm run preview`    | Locally preview the production build                                     |
| `npm run typecheck`  | Type-check with `tsc` without emitting files                             |
| `npm test`           | Run the unit tests once with Vitest                                      |
| `npm run test:watch` | Run the unit tests in watch mode                                         |
| `npm run lint`       | Run oxlint on `src/`                                                     |
| `npm run lint:fix`   | Auto-fix lint issues                                                     |
| `npm run format`     | Check formatting of TypeScript, SCSS and `vite.config.ts` with oxfmt     |
| `npm run format:fix` | Format those files in place                                              |
