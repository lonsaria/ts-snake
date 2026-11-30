import "./assets/styles/styles.scss";

import { Game } from "./game/game";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const game = new Game(canvas, 20);

game.start();
