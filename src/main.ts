import "./assets/styles/styles.scss";

import { Game } from "./game/game";
import { readPalette } from "./game/theme";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
const startButton = document.querySelector<HTMLButtonElement>("#start");
const intro = document.querySelector<HTMLElement>("#intro");
const playground = document.querySelector<HTMLElement>("#playground");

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

const game = new Game(canvas, 20, readPalette());

startButton.addEventListener("click", () => {
  intro.hidden = true;
  playground.hidden = false;
  game.start();
});

const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");

themeQuery.addEventListener("change", () => {
  game.applyPalette(readPalette());
});
