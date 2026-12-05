import { Renderer } from "./renderer";
import { Snake } from "./snake";
import { Food } from "./food";

import type { Direction } from "../types/types";

export class Game {
  private renderer: Renderer;
  private snake: Snake;
  private food: Food;

  private loopId: number | null;
  private speed: number;

  private isRunning: boolean = false;

  private readonly columns: number;
  private readonly rows: number;

  constructor(canvas: HTMLCanvasElement, cellSize: number) {
    this.renderer = new Renderer(canvas, cellSize);

    this.columns = this.renderer.getColumns();
    this.rows = this.renderer.getRows();

    // Определяем начальную позицию змейки
    const center = this.renderer.getCenter();
    this.snake = new Snake({ x: center.x, y: center.y }, 3, "RIGHT");

    // Определяем начальную точку для фрукта
    this.food = new Food({ x: 0, y: 0 });
    this.food.respawn(this.columns, this.rows, this.snake.getBody());

    // Инициализация игрового цикла
    this.loopId = null;
    this.speed = 100;

    document.addEventListener("keydown", this.handleInput);
  }

  start(): void {
    this.loopId = window.setInterval(() => this.tick(), this.speed);
    this.isRunning = true;
  }

  stop(): void {
    if (this.loopId) {
      clearInterval(this.loopId);
    }
    this.isRunning = false;
  }

  restart(): void {
    this.stop();

    // Пересоздает змейку
    const center = this.renderer.getCenter();
    this.snake = new Snake({ x: center.x, y: center.y }, 3, "RIGHT");

    // Определяем точку для фрукта
    this.food = new Food({ x: 0, y: 0 });
    this.food.respawn(this.columns, this.rows, this.snake.getBody());

    // Запускает новую итерацию
    this.start();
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

    // Перезапуск по Space/Enter, если игра не запущена
    if (!this.isRunning && (event.key === " " || event.key === "Enter")) {
      event.preventDefault();
      this.restart();
    }
  };

  tick(): void {
    const head = this.snake.getHead();
    const foodPos = this.food.getPosition();

    if (head.x === foodPos.x && head.y === foodPos.y) {
      this.snake.move(true);
      this.food.respawn(this.columns, this.rows, this.snake.getBody());
    } else {
      this.snake.move(false);
    }

    // "Портальная" логика: голова вышла за границы — появляется с противоположной стороны
    const newHead = this.snake.getHead();
    this.snake.teleportTo({
      x: (newHead.x + this.columns) % this.columns,
      y: (newHead.y + this.rows) % this.rows,
    });

    if (this.snake.hasCollidedWithSelf()) {
      this.stop(); // Останавливаем цикл

      // Рисуем финальный кадр, чтобы игрок видел место аварии
      this.renderer.clear();
      this.renderer.drawGrid();
      this.renderer.drawCell(this.food.getPosition(), "#e63946");
      this.snake.getBody().forEach((segment, index) => {
        const color = index === 0 ? "#2d6a4f" : "#52b788";
        this.renderer.drawCell(segment, color);
      });

      // Рисуем текст поверх
      this.renderer.drawText("GAME OVER", "#e63946", 40);
      this.renderer.drawText("Press SPACE to restart", "#ffffff", 20);
    } else {
      this.renderer.clear();
      this.renderer.drawGrid();
      this.renderer.drawCell(this.food.getPosition(), "#e63946");

      this.snake.getBody().forEach((segment, index) => {
        const color = index === 0 ? "#2d6a4f" : "#52b788";
        this.renderer.drawCell(segment, color);
      });
    }
  }
}
