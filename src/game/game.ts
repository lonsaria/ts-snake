import { Renderer } from "./renderer";
import { Snake } from "./snake";
import { Food } from "./food";

import type { Direction } from "../types/types";

export class Game {
  private renderer: Renderer;
  private snake: Snake;
  private loopId: number | null;
  private speed: number;

  private readonly columns: number;
  private readonly rows: number;

  private food: Food;

  constructor(canvas: HTMLCanvasElement, cellSize: number) {
    this.renderer = new Renderer(canvas, cellSize);

    this.columns = Math.floor(canvas.width / cellSize);
    this.rows = Math.floor(canvas.height / cellSize);

    // Определяем начальную позицию змейки
    const centerX = Math.floor(this.columns / 2);
    const centerY = Math.floor(this.rows / 2);

    this.snake = new Snake({ x: centerX, y: centerY }, 3, "RIGHT");

    // Определяем начальную точку для фрукта
    this.food = new Food({ x: 0, y: 0 });
    this.food.respawn(this.columns, this.rows, this.snake.getBody());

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
    this.renderer.clear();
    this.renderer.drawGrid();

    const head = this.snake.getHead();
    const foodPos = this.food.getPosition();

    if (head.x === foodPos.x && head.y === foodPos.y) {
      this.snake.move(true);
      this.food.respawn(this.columns, this.rows, this.snake.getBody());
    } else {
      this.snake.move(false);
    }

    // Отрисовка еды
    this.renderer.drawCell(this.food.getPosition(), "#e63946");

    // Отрисовка змейки
    const body = this.snake.getBody();

    body.forEach((segment, index) => {
      const color = index === 0 ? "#2d6a4f" : "#52b788";
      this.renderer.drawCell(segment, color);
    });
  }
}
