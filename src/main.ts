import "./assets/styles/styles.scss";

import { Game } from "./game/game";
import { readPalette } from "./game/theme";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
const startButton = document.querySelector<HTMLButtonElement>("#start");
const intro = document.querySelector<HTMLElement>("#intro");
const playground = document.querySelector<HTMLElement>("#playground");
const scoreBoard = document.querySelector<HTMLElement>("#score");
const themeToggle = document.querySelector<HTMLButtonElement>("#theme-toggle");
const sunIcon = document.querySelector<SVGElement>("#sun");
const moonIcon = document.querySelector<SVGElement>("#moon");

if (!canvas) {
  throw new Error('Canvas element "#game" not found');
}

if (!startButton) {
  throw new Error('Start button "#start" not found');
}

if (!intro) {
  throw new Error('Intro element "#intro" not found');
}

if (!playground) {
  throw new Error('Playground element "#playground" not found');
}

if (!scoreBoard) {
  throw new Error('Score board element "#score" not found');
}

if (!themeToggle) {
  throw new Error('Theme toggle button "#theme-toggle" not found');
}

if (!sunIcon) {
  throw new Error('Sun icon "#sun" not found');
}

if (!moonIcon) {
  throw new Error('Moon icon "#moon" not found');
}

const themeToggleButton = themeToggle;
const sunIconElement = sunIcon;
const moonIconElement = moonIcon;

const scoreValue = scoreBoard.querySelector<HTMLElement>("#current-score");
const bestScoreValue = scoreBoard.querySelector<HTMLElement>("#best-score");

if (!scoreValue) {
  throw new Error('Current score element "#current-score" not found');
}

if (!bestScoreValue) {
  throw new Error('Best score element "#best-score" not found');
}

// Initialize the game with the canvas, grid size, and the current color palette
const game = new Game(canvas, 20, readPalette(), (score, bestScore) => {
  scoreValue.textContent = `Score: ${score}`;
  bestScoreValue.textContent = `Best: ${bestScore}`;
});

startButton.addEventListener("click", () => {
  intro.hidden = true;
  playground.hidden = false;
  game.start();
});

// Listen for changes in the user's color scheme preference
const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");
type Theme = "light" | "dark";

const savedTheme = localStorage.getItem("theme");
let theme: Theme = savedTheme === "light" || savedTheme === "dark"
  ? savedTheme
  : themeQuery.matches ? "dark" : "light";

function applyTheme(nextTheme: Theme, persist = false): void {
  theme = nextTheme;
  document.documentElement.dataset.theme = theme;

  const isDark = theme === "dark";
  themeToggleButton.setAttribute("aria-checked", String(isDark));
  themeToggleButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  sunIconElement.toggleAttribute("hidden", isDark);
  moonIconElement.toggleAttribute("hidden", !isDark);

  if (persist) {
    localStorage.setItem("theme", theme);
  }

  game.applyPalette(readPalette());
}

applyTheme(theme);

themeToggleButton.addEventListener("click", () => {
  applyTheme(theme === "dark" ? "light" : "dark", true);
});

themeQuery.addEventListener("change", () => {
  if (!localStorage.getItem("theme")) {
    applyTheme(themeQuery.matches ? "dark" : "light");
  }
});
