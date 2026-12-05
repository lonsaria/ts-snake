import { Renderer } from "./renderer";
import { Snake } from "./snake";
import { Food } from "./food";

import type { Direction } from "../types/types";

const INITIAL_SPEED = 150;
const MIN_SPEED = 50;
const SPEED_STEP = 5;

export class Game {
  private renderer: Renderer;
  private snake: Snake;
  private food: Food;

  private frameId: number | null;
  private speed: number;
  private lastTime: number | null = null;
  private accumulator: number = 0;
  private directionQueue: Direction[] = [];

  private isPaused: boolean = false;
  private isGameOver: boolean = false;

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
    this.frameId = null;
    this.speed = INITIAL_SPEED;

    document.addEventListener("keydown", this.handleInput);
  }

  start(): void {
    this.stop();

    this.lastTime = null;
    this.accumulator = 0;
    this.frameId = requestAnimationFrame(this.loop);
  }

  stop(): void {
    // Отдельный метод только для teardown таймера, без управления игровыми флагами
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  // Игровой цикл на requestAnimationFrame с накоплением времени (аналог setInterval с фиксированной задержкой)
  private readonly loop = (timestamp: number): void => {
    this.frameId = requestAnimationFrame(this.loop);

    if (this.lastTime === null) {
      this.lastTime = timestamp;
    }

    const delta = timestamp - this.lastTime;
    this.lastTime = timestamp;

    this.accumulator += delta;
    while (!this.isGameOver && this.accumulator >= this.speed) {
      this.accumulator -= this.speed;
      this.update();
    }

    // После game over update() уже нарисовал финальный кадр с текстом,
    // поэтому render() здесь затирать его нельзя
    if (this.isGameOver) return;

    this.render();
  };

  // Флаг запущенности выводится из состояния: игра бежит, пока не на паузе и не окончена
  private get isRunning(): boolean {
    return !this.isGameOver && !this.isPaused;
  }

  restart(): void {
    this.stop();

    // Сбрасываем состояние после game over или паузы
    this.isGameOver = false;
    this.isPaused = false;
    this.directionQueue = [];

    // Возвращаем начальную скорость, даже если она менялась по ходу игры
    this.speed = INITIAL_SPEED;

    // Пересоздает змейку
    const center = this.renderer.getCenter();
    this.snake = new Snake({ x: center.x, y: center.y }, 3, "RIGHT");

    // Определяем точку для фрукта
    this.food = new Food({ x: 0, y: 0 });
    this.food.respawn(this.columns, this.rows, this.snake.getBody());

    // Запускает новую итерацию
    this.start();
  }

  togglePause(): void {
    if (this.isGameOver) return; // Нельзя ставить на паузу, если игра уже окончена

    this.isPaused = !this.isPaused;

    // Используем те же методы, что и для старта/рестарта — без дублирования логики
    if (this.isPaused) {
      this.stop(); // Останавливаем таймер
      this.directionQueue = []; // Очищаем очередь поворотов при паузе
      this.renderer.drawText("PAUSED", "#ffffff", 40);
    } else {
      this.start(); // Запускаем таймер заново
    }
  }

  private queueDirection(direction: Direction): void {
    // Повороты кладём в очередь и применяем по одному в update —
    // так быстрые нажатия не теряются и не создают конфликтов
    this.directionQueue.push(direction);
  }

  handleInput = (event: KeyboardEvent) => {
    // Обработка паузы (например, клавиша P или Escape)
    if (event.key === "p" || event.key === "Escape") {
      event.preventDefault();
      this.togglePause();
      return; // Выходим, чтобы не менять направление во время паузы
    }

    // Если игра на паузе, игнорируем управление змейкой
    if (this.isPaused) return;

    // Перезапуск по Space/Enter, если игра не запущена
    if (!this.isRunning && (event.key === " " || event.key === "Enter")) {
      event.preventDefault();
      this.restart();
    }

    if (this.isRunning) {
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
        this.queueDirection(newDirection);
      }
    }
  };

  private update(): void {
    // Применяем поворот из очереди, если он есть
    const nextDirection = this.directionQueue.shift();
    if (nextDirection) {
      this.snake.changeDirection(nextDirection);
    }

    const head = this.snake.getHead();
    const foodPos = this.food.getPosition();

    if (head.x === foodPos.x && head.y === foodPos.y) {
      this.snake.move(true);
      this.food.respawn(this.columns, this.rows, this.snake.getBody());

      // Каждый фрукт немного ускоряет игру, но не быстрее MIN_SPEED
      this.speed = Math.max(MIN_SPEED, this.speed - SPEED_STEP);
    } else {
      this.snake.move(false);
    }

    // "Портальная" логика: голова вышла за границы — появляется с противоположной стороны
    const newHead = this.snake.getHead();
    this.snake.teleportTo(
      {
        x: (newHead.x + this.columns) % this.columns,
        y: (newHead.y + this.rows) % this.rows,
      },
      this.columns,
      this.rows
    );

    if (this.snake.hasCollidedWithSelf()) {
      this.stop(); // Останавливаем цикл
      this.isGameOver = true;

      // Рисуем финальный кадр, чтобы игрок видел место аварии
      this.render();
      this.renderer.drawText("GAME OVER", "#e63946", 40);
      this.renderer.drawText("Press SPACE to restart", "#ffffff", 20);
    }
  }

  private render(): void {
    this.renderer.clear();
    this.renderer.drawGrid();
    this.renderer.drawCircle(this.food.getPosition(), "#e63946");

    this.snake.getBody().forEach((segment, index) => {
      const color = index === 0 ? "#2d6a4f" : "#52b788";
      this.renderer.drawCell(segment, color);
    });
  }
}
