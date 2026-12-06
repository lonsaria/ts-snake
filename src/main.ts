import "./assets/styles/styles.scss";

import { Game } from "./game/game";
import { readPalette } from "./game/theme";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
const startButton = document.querySelector<HTMLButtonElement>("#start");
const intro = document.querySelector<HTMLElement>("#intro");
const playground = document.querySelector<HTMLElement>("#playground");
const scoreBoard = document.querySelector<HTMLElement>("#score");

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

themeQuery.addEventListener("change", () => {
  game.applyPalette(readPalette());
});
