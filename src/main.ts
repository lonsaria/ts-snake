import "./assets/styles/styles.scss";

import { Renderer } from "./game/renderer";
import { Snake } from "./game/snake";

import type { Point } from "./types/types";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const renderer = new Renderer(canvas, 20);

renderer.clear();
renderer.drawGrid();

const startPoint: Point = { x: 5, y: 5 };
const snake = new Snake(startPoint, 3, "RIGHT");

// Отрисовка змейки (голова темно-зеленая, тело светло-зеленое)
snake.getBody().forEach((segment, index) => {
  const color = index === 0 ? "#2d6a4f" : "#52b788";
  renderer.drawCell(segment, color);
});
