import { Renderer } from "./renderer";
import { Snake } from "./snake";

import type { Direction } from "../types/types";

export class Game {
  private renderer: Renderer;
  private snake: Snake;
  private loopId: number | null;
  private speed: number;

  constructor(canvas: HTMLCanvasElement, cellSize: number) {
    this.renderer = new Renderer(canvas, cellSize);

    // Определяем начальную позицию змейки
    const centerX = Math.floor(Math.floor(canvas.width / cellSize) / 2);
    const centerY = Math.floor(Math.floor(canvas.height / cellSize) / 2);

    this.snake = new Snake({ x: centerX, y: centerY }, 3, "RIGHT");

    this.loopId = null;
    this.speed = 100;

    document.addEventListener("keydown", this.handleInput);
  }

  start(): void {
    this.loopId = window.setInterval(() => this.tick(), this.speed);
  }

  stop(): void {
    if (this.loopId) {
      clearInterval(this.loopId);
    }
  }

  handleInput = (event: KeyboardEvent) => {
    const keyToDirection: Record<string, Direction> = {
      ArrowUp: "UP",
      ArrowDown: "DOWN",
      ArrowLeft: "LEFT",
      ArrowRight: "RIGHT",
      w: "UP",
      s: "DOWN",
      a: "LEFT",
      d: "RIGHT",
    };

    const newDirection = keyToDirection[event.key];

    if (newDirection) {
      event.preventDefault();
      this.snake.changeDirection(newDirection);
    }
  };

  tick(): void {
    this.snake.move();
    this.renderer.clear();
    this.renderer.drawGrid();

    // Отрисовка змейки
    this.snake.getBody().forEach((segment, index) => {
      const color = index === 0 ? "#2d6a4f" : "#52b788";
      this.renderer.drawCell(segment, color);
    });
  }
}
