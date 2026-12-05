import "./assets/styles/styles.scss";

import { Game } from "./game/game";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error('Canvas element "#game" not found');
}

const game = new Game(canvas, 20);

game.start();
