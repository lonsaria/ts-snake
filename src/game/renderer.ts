import { buildRamp } from "./color";

import type { Point } from "../types";
import type { Palette } from "./theme";

const RAMP_STEPS = 64;

export class Renderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly grid: HTMLCanvasElement;
  private readonly cellSize: number;
  private readonly columns: number;
  private readonly rows: number;
  private palette: Palette;
  private ramp: string[];

  constructor(canvas: HTMLCanvasElement, cellSize: number, palette: Palette) {
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Failed to obtain the 2D canvas context.");
    }

    this.ctx = ctx;

    this.cellSize = cellSize;

    this.columns = Math.floor(canvas.width / this.cellSize);
    this.rows = Math.floor(canvas.height / this.cellSize);

    if (canvas.width % this.cellSize !== 0 || canvas.height % this.cellSize !== 0) {
      throw new Error("Canvas dimensions must be divisible by cell size");
    }

    this.palette = palette;
    this.ramp = buildRamp(palette.snakeHead, palette.snakeTail, RAMP_STEPS);

    this.grid = document.createElement("canvas");
    this.grid.width = canvas.width;
    this.grid.height = canvas.height;

    const gridCtx = this.grid.getContext("2d");

    if (!gridCtx) {
      throw new Error("Failed to obtain the grid canvas context.");
    }

    this.drawGridLines(gridCtx);
  }

  private drawGridLines(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = this.palette.grid;
    ctx.lineWidth = 1;

    for (let x = 0; x <= this.columns; x++) {
      ctx.beginPath();
      ctx.moveTo(x * this.cellSize, 0);
      ctx.lineTo(x * this.cellSize, this.grid.height);
      ctx.stroke();
    }

    for (let y = 0; y <= this.rows; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * this.cellSize);
      ctx.lineTo(this.grid.width, y * this.cellSize);
      ctx.stroke();
    }
  }

  setPalette(palette: Palette): void {
    this.palette = palette;
    this.ramp = buildRamp(palette.snakeHead, palette.snakeTail, RAMP_STEPS);

    const gridCtx = this.grid.getContext("2d");

    if (!gridCtx) {
      return;
    }

    gridCtx.clearRect(0, 0, this.grid.width, this.grid.height);
    this.drawGridLines(gridCtx);
  }

  getColumns(): number {
    return this.columns;
  }

  getRows(): number {
    return this.rows;
  }

  getCenter(): Point {
    return {
      x: Math.floor(this.columns / 2),
      y: Math.floor(this.rows / 2),
    };
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
  }

  drawGrid(): void {
    this.ctx.drawImage(this.grid, 0, 0);
  }

  drawCell(point: Point, color: string, padding: number = 1): void {
    const pixelX = point.x * this.cellSize + padding;
    const pixelY = point.y * this.cellSize + padding;
    const size = this.cellSize - padding * 2;

    this.ctx.fillStyle = color;
    this.ctx.fillRect(pixelX, pixelY, size, size);
  }

  drawSnake(body: readonly Point[]): void {
    const denominator = Math.max(body.length - 1, 1);

    for (let index = 0; index < body.length; index++) {
      const t = index / denominator;
      const color = this.ramp[Math.round(t * (this.ramp.length - 1))] ?? this.palette.snakeTail;

      this.drawCell(body[index]!, color);
    }
  }

  drawCircle(point: Point, color: string, padding: number = 1): void {
    const centerX = point.x * this.cellSize + this.cellSize / 2;
    const centerY = point.y * this.cellSize + this.cellSize / 2;
    const radius = (this.cellSize - padding * 2) / 2;

    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = color;
    this.ctx.fill();
  }

  drawText(text: string, color: string, fontSize: number = 30, offsetY: number = 0): void {
    this.ctx.font = `${fontSize}px sans-serif`;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = "center";
    this.ctx.fillText(text, this.ctx.canvas.width / 2, this.ctx.canvas.height / 2 + offsetY);
  }
}
