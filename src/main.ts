import "./assets/styles/styles.scss";

import { Game } from "./game/game";
import { getRequiredElement } from "./ui/dom";
import { readPalette, setupTheme } from "./ui/theme";

const canvas = getRequiredElement<HTMLCanvasElement>("#game", "Canvas");
const startButton = getRequiredElement<HTMLButtonElement>("#start", "Start button");
const intro = getRequiredElement<HTMLElement>("#intro", "Intro");
const playground = getRequiredElement<HTMLElement>("#playground", "Playground");
const scoreBoard = getRequiredElement<HTMLElement>("#score", "Score board");
const themeToggleButton = getRequiredElement<HTMLButtonElement>(
  "#theme-toggle",
  "Theme toggle button"
);
const sunIcon = getRequiredElement<SVGElement>("#sun", "Sun icon");
const moonIcon = getRequiredElement<SVGElement>("#moon", "Moon icon");
const scoreValue = getRequiredElement<HTMLElement>("#current-score", "Current score", scoreBoard);
const bestScoreValue = getRequiredElement<HTMLElement>("#best-score", "Best score", scoreBoard);

const game = new Game(canvas, 20, readPalette(), (score, bestScore) => {
  scoreValue.textContent = `Score: ${score}`;
  bestScoreValue.textContent = `Best: ${bestScore}`;
});

startButton.addEventListener("click", () => {
  intro.hidden = true;
  playground.hidden = false;
  game.start();
});

setupTheme(game, { toggleButton: themeToggleButton, sunIcon, moonIcon });
