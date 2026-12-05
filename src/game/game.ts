import { Renderer } from "./renderer";
import { Snake, OPPOSITE_DIRECTIONS } from "./snake";
import { Food } from "./food";

import type { Direction } from "../types";
import type { Palette } from "./theme";

const INITIAL_TICK_INTERVAL = 150;
const MIN_TICK_INTERVAL = 50;
const TICK_INTERVAL_STEP = 5;

const MAX_FRAME_DELTA = 250;
const MAX_STEPS_PER_FRAME = 5;

const MAX_DIRECTION_QUEUE = 2;

const KEY_TO_DIRECTION: Readonly<Record<string, Direction>> = {
  arrowup: "UP",
  arrowdown: "DOWN",
  arrowleft: "LEFT",
  arrowright: "RIGHT",
  w: "UP",
  s: "DOWN",
  a: "LEFT",
  d: "RIGHT",
};

type GameState = "idle" | "playing" | "paused" | "over" | "won";

export class Game {
  private renderer: Renderer;
  private snake: Snake;
  private food: Food;
  private palette: Palette;

  private frameId: number | null;
  private tickInterval: number;
  private lastTime: number | null = null;
  private accumulator: number = 0;
  private directionQueue: Direction[] = [];

  private state: GameState = "idle";
  private dirty = true;

  private readonly columns: number;
  private readonly rows: number;

  constructor(canvas: HTMLCanvasElement, cellSize: number, palette: Palette) {
    this.palette = palette;
    this.renderer = new Renderer(canvas, cellSize, palette);

    this.columns = this.renderer.getColumns();
    this.rows = this.renderer.getRows();

    this.snake = this.createSnake();
    this.food = this.createFood();

    this.frameId = null;
    this.tickInterval = INITIAL_TICK_INTERVAL;

    document.addEventListener("keydown", this.handleInput);
  }

  private createSnake(): Snake {
    const center = this.renderer.getCenter();
    return new Snake({ x: center.x, y: center.y }, 3, "RIGHT");
  }

  private createFood(): Food {
    const food = new Food({ x: 0, y: 0 });
    food.respawn(this.columns, this.rows, this.snake.getBody());
    return food;
  }

  start(): void {
    this.stop();

    this.state = "playing";
    this.dirty = true;
    this.lastTime = null;
    this.accumulator = 0;
    this.frameId = requestAnimationFrame(this.loop);
  }

  stop(): void {
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  destroy(): void {
    this.stop();
    document.removeEventListener("keydown", this.handleInput);
  }

  applyPalette(palette: Palette): void {
    this.palette = palette;
    this.renderer.setPalette(palette);

    if (this.state === "playing" || this.state === "idle") {
      this.dirty = true;
      return;
    }

    this.redraw();
    this.dirty = false;
  }

  private redraw(): void {
    this.render();

    if (this.state === "paused") {
      this.renderer.drawText("PAUSED", this.palette.text, 40);
      return;
    }

    if (this.state === "over" || this.state === "won") {
      this.drawEndOverlay(this.state);
    }
  }

  private readonly loop = (timestamp: number): void => {
    this.frameId = requestAnimationFrame(this.loop);

    if (this.state !== "playing") return;

    if (this.lastTime === null) {
      this.lastTime = timestamp;
    }

    const delta = Math.min(timestamp - this.lastTime, MAX_FRAME_DELTA);
    this.lastTime = timestamp;

    this.accumulator += delta;

    let steps = 0;
    while (
      this.accumulator >= this.tickInterval &&
      steps < MAX_STEPS_PER_FRAME &&
      this.state === "playing"
    ) {
      this.accumulator -= this.tickInterval;
      this.update();
      steps++;
    }

    this.accumulator = Math.min(this.accumulator, this.tickInterval);

    if (this.state !== "playing") return;

    if (this.dirty) {
      this.render();
      this.dirty = false;
    }
  };

  private get isRunning(): boolean {
    return this.state === "playing";
  }

  restart(): void {
    this.stop();

    this.directionQueue = [];
    this.tickInterval = INITIAL_TICK_INTERVAL;

    this.snake = this.createSnake();
    this.food = this.createFood();

    this.start();
  }

  togglePause(): void {
    if (this.state === "over" || this.state === "won") return;

    if (this.state === "paused") {
      this.start();
      return;
    }

    if (!this.isRunning) return;

    this.state = "paused";
    this.stop();
    this.directionQueue = [];
    this.renderer.drawText("PAUSED", this.palette.text, 40);
  }

  private queueDirection(direction: Direction): void {
    const effective = this.directionQueue.at(-1) ?? this.snake.getDirection();

    if (direction === effective || direction === OPPOSITE_DIRECTIONS[effective]) {
      return;
    }

    if (this.directionQueue.length >= MAX_DIRECTION_QUEUE) {
      return;
    }

    this.directionQueue.push(direction);
  }

  handleInput = (event: KeyboardEvent) => {
    if (event.code === "KeyP" || event.key === "Escape") {
      event.preventDefault();
      this.togglePause();
      return;
    }

    if (this.state === "paused") return;

    if (
      (this.state === "over" || this.state === "won") &&
      (event.key === " " || event.key === "Enter")
    ) {
      event.preventDefault();
      this.restart();
      return;
    }

    if (!this.isRunning) return;

    const newDirection = KEY_TO_DIRECTION[event.key.toLowerCase()];

    if (newDirection) {
      event.preventDefault();
      this.queueDirection(newDirection);
    }
  };

  private update(): void {
    const nextDirection = this.directionQueue.shift();
    if (nextDirection) {
      this.snake.changeDirection(nextDirection);
    }

    const head = this.snake.getHead();
    const foodPosition = this.food.getPosition();
    const hasEaten = head.x === foodPosition.x && head.y === foodPosition.y;

    this.snake.move(this.columns, this.rows, hasEaten);
    this.dirty = true;

    if (this.snake.hasCollidedWithSelf()) {
      this.endGame("over");
      return;
    }

    if (hasEaten) {
      this.tickInterval = Math.max(MIN_TICK_INTERVAL, this.tickInterval - TICK_INTERVAL_STEP);

      const respawned = this.food.respawn(this.columns, this.rows, this.snake.getBody());

      if (!respawned) {
        this.endGame("won");
      }
    }
  }

  private endGame(result: "over" | "won"): void {
    this.stop();
    this.state = result;

    this.redraw();
    this.dirty = false;
  }

  private drawEndOverlay(result: "over" | "won"): void {
    const label = result === "won" ? "YOU WIN!" : "GAME OVER";
    const color = result === "won" ? this.palette.success : this.palette.danger;

    this.renderer.drawText(label, color, 40, -20);
    this.renderer.drawText("Press SPACE to restart", this.palette.text, 20, 20);
  }

  private render(): void {
    this.renderer.clear();
    this.renderer.drawGrid();

    if (this.state !== "won") {
      this.renderer.drawCircle(this.food.getPosition(), this.palette.food);
    }

    this.renderer.drawSnake(this.snake.getBody());
  }
}
