import "./assets/styles/styles.scss";

import { Game } from "./game/game";
import { readPalette } from "./game/theme";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error('Canvas element "#game" not found');
}

const game = new Game(canvas, 20, readPalette());

game.start();

const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");

themeQuery.addEventListener("change", () => {
  game.applyPalette(readPalette());
});
