# Snake Game

A classic Snake game built with **TypeScript** and **Vite**.

## Tech Stack

| Category         | Technology           |
| ---------------- | -------------------- |
| Language         | TypeScript ~7.0.2    |
| Build Tool       | Vite ^8.4.0          |
| CSS Preprocessor | Sass (sass-embedded) |
| Linter           | oxlint               |
| Formatter        | oxfmt                |

## Project Structure

```
├── public/
│   └── favicon.svg          # Snake-themed SVG favicon
├── src/
│   ├── assets/
│   │   └── styles/              # Styles
│   └── main.ts                  # Application entry point
├── index.html                   # HTML entry point (game canvas: 400x400)
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript compiler options
├── package.json                 # Dependencies & scripts
├── oxlintrc.json                # Linter rules
└── .oxfmtrc.json                # Formatter rules
```

### Directory Descriptions

- **`public/`** — Static assets served as-is. Currently contains the game favicon.
- **`src/`** — Source code. All TypeScript and SCSS files live here.
  - **`src/assets/styles/`** — Modular SCSS architecture using partials. Each partial handles a specific concern (variables, reset, layout, game canvas). The main `styles.scss` file imports them in the correct order.
  - **`src/main.ts`** — Single TypeScript entry point. Imports styles and will contain the game logic.
- **`index.html`** — The HTML shell. Contains a `<canvas id="game" width="400" height="400">` element used as the game rendering surface.

## Getting Started

### Prerequisites

- Node.js 18+

### Installation

```bash
npm install
```

### Scripts

| Command              | Description                                                              |
| -------------------- | ------------------------------------------------------------------------ |
| `npm run dev`        | Start the Vite development server with hot module replacement            |
| `npm run build`      | Type-check with TypeScript and build for production (outputs to `dist/`) |
| `npm run preview`    | Locally preview the production build                                     |
| `npm run lint`       | Run oxlint on `src/`                                                     |
| `npm run lint:fix`   | Auto-fix lint issues                                                     |
| `npm run format`     | Check code formatting with oxfmt                                         |
| `npm run format:fix` | Auto-format code with oxfmt                                              |

## Development Conventions

- **Line width:** 100 characters
- **Indentation:** 2 spaces
- **Target:** ES2023
- **Strict mode:** Enabled (including `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`)
