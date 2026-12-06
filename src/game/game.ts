import { Renderer } from "./renderer";
import { Snake, OPPOSITE_DIRECTIONS } from "./snake";
import { Food } from "./food";
import { InputController } from "./input";

import type { Direction, InputIntent, Palette } from "../types";

const INITIAL_TICK_INTERVAL = 150;
const MIN_TICK_INTERVAL = 80;
const INITIAL_SNAKE_LENGTH = 3;

const MAX_FRAME_DELTA = 250;
const MAX_STEPS_PER_FRAME = 5;

const MAX_DIRECTION_QUEUE = 2;

type GameState = "idle" | "playing" | "paused" | "over" | "won";
type ScoreChangeHandler = (score: number, bestScore: number) => void;

export class Game {
  private renderer: Renderer;
  private snake: Snake;
  private food: Food;
  private palette: Palette;
  private readonly onScoreChange: ScoreChangeHandler;

  private readonly input: InputController;
  private frameId: number | null;
  private tickInterval: number;
  private lastTime: number | null = null;
  private accumulator: number = 0;
  private directionQueue: Direction[] = [];

  private state: GameState = "idle";
  private dirty = true;

  private readonly columns: number;
  private readonly rows: number;

  private currentScore = 0;
  private bestScoreValue = 0;

  constructor(
    canvas: HTMLCanvasElement,
    cellSize: number,
    palette: Palette,
    onScoreChange: ScoreChangeHandler
  ) {
    this.palette = palette;
    this.onScoreChange = onScoreChange;
    this.renderer = new Renderer(canvas, cellSize, palette);

    this.columns = this.renderer.getColumns();
    this.rows = this.renderer.getRows();

    this.snake = this.createSnake();
    this.food = this.createFood();

    this.frameId = null;
    this.tickInterval = INITIAL_TICK_INTERVAL;

    this.input = new InputController(this.handleIntent);
    this.notifyScoreChange();
  }

  private createSnake(): Snake {
    const center = this.renderer.getCenter();
    return new Snake({ x: center.x, y: center.y }, INITIAL_SNAKE_LENGTH, "RIGHT");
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
    this.input.destroy();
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
      this.renderer.drawDimmer();
      this.renderer.drawText("PAUSED", this.palette.text, 40);
      return;
    }

    if (this.state === "over" || this.state === "won") {
      this.renderer.drawDimmer();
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
    this.currentScore = 0;
    this.notifyScoreChange();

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
    this.redraw();
    this.dirty = false;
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

  private handleIntent = (intent: InputIntent): boolean => {
    switch (intent.type) {
      case "direction":
        if (!this.isRunning) {
          return false;
        }

        this.queueDirection(intent.direction);
        return true;

      case "toggle-pause":
        this.togglePause();
        return true;

      case "restart":
        if (this.state !== "over" && this.state !== "won") {
          return false;
        }

        this.restart();
        return true;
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
      this.currentScore++;
      const maxScore = Math.max(1, this.columns * this.rows - INITIAL_SNAKE_LENGTH);
      const progress = Math.min(this.currentScore / maxScore, 1);
      this.tickInterval =
        INITIAL_TICK_INTERVAL - (INITIAL_TICK_INTERVAL - MIN_TICK_INTERVAL) * progress;
      this.bestScoreValue = Math.max(this.bestScoreValue, this.currentScore);
      this.notifyScoreChange();

      const respawned = this.food.respawn(this.columns, this.rows, this.snake.getBody());

      if (!respawned) {
        this.endGame("won");
      }
    }
  }

  get score(): number {
    return this.currentScore;
  }

  get bestScore(): number {
    return this.bestScoreValue;
  }

  private notifyScoreChange(): void {
    this.onScoreChange(this.currentScore, this.bestScoreValue);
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
