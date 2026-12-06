import { buildRamp } from "./color";

import type { Palette, Point } from "../types";

const RAMP_STEPS = 64;

export class Renderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly grid: HTMLCanvasElement;
  private readonly cellSize: number;
  private readonly columns: number;
  private readonly rows: number;
  private readonly width: number;
  private readonly height: number;
  private palette: Palette;
  private ramp: string[];
  private scaleX = 1;
  private scaleY = 1;

  constructor(canvas: HTMLCanvasElement, cellSize: number, palette: Palette) {
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Failed to obtain the 2D canvas context.");
    }

    this.canvas = canvas;
    this.ctx = ctx;
    this.cellSize = cellSize;

    this.width = canvas.width;
    this.height = canvas.height;

    this.columns = Math.floor(this.width / this.cellSize);
    this.rows = Math.floor(this.height / this.cellSize);

    if (this.width % this.cellSize !== 0 || this.height % this.cellSize !== 0) {
      throw new Error("Canvas dimensions must be divisible by cell size");
    }

    this.palette = palette;
    this.ramp = buildRamp(palette.snakeHead, palette.snakeTail, RAMP_STEPS);

    this.grid = document.createElement("canvas");
    this.setupSize();
  }

  private setupSize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;

    const cssWidth = rect.width || this.width;
    const cssHeight = rect.height || this.height;

    const deviceWidth = Math.max(1, Math.round(cssWidth * ratio));
    const deviceHeight = Math.max(1, Math.round(cssHeight * ratio));

    this.canvas.width = deviceWidth;
    this.canvas.height = deviceHeight;

    this.scaleX = deviceWidth / this.width;
    this.scaleY = deviceHeight / this.height;

    this.applyTransform();

    this.grid.width = deviceWidth;
    this.grid.height = deviceHeight;

    this.drawGridLines(this.getGridContext());
  }

  private applyTransform(): void {
    this.ctx.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0);
  }

  private getGridContext(): CanvasRenderingContext2D {
    const ctx = this.grid.getContext("2d");

    if (!ctx) {
      throw new Error("Failed to obtain the grid canvas context.");
    }

    return ctx;
  }

  private drawGridLines(ctx: CanvasRenderingContext2D): void {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.grid.width, this.grid.height);
    ctx.strokeStyle = this.palette.grid;

    const thicknessX = Math.max(1, Math.round(this.scaleX));
    const thicknessY = Math.max(1, Math.round(this.scaleY));

    const offsetX = thicknessX / 2;
    const offsetY = thicknessY / 2;

    const maxX = this.grid.width - offsetX;
    const maxY = this.grid.height - offsetY;

    ctx.lineWidth = thicknessX;

    for (let x = 0; x <= this.columns; x++) {
      const position = Math.min(Math.round(x * this.cellSize * this.scaleX) + offsetX, maxX);

      ctx.beginPath();
      ctx.moveTo(position, 0);
      ctx.lineTo(position, this.grid.height);
      ctx.stroke();
    }

    ctx.lineWidth = thicknessY;

    for (let y = 0; y <= this.rows; y++) {
      const position = Math.min(Math.round(y * this.cellSize * this.scaleY) + offsetY, maxY);

      ctx.beginPath();
      ctx.moveTo(0, position);
      ctx.lineTo(this.grid.width, position);
      ctx.stroke();
    }
  }

  setPalette(palette: Palette): void {
    this.palette = palette;
    this.ramp = buildRamp(palette.snakeHead, palette.snakeTail, RAMP_STEPS);
    this.drawGridLines(this.getGridContext());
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
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.applyTransform();
  }

  drawGrid(): void {
    this.ctx.drawImage(this.grid, 0, 0, this.width, this.height);
  }

  drawDimmer(): void {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    this.ctx.fillRect(0, 0, this.width, this.height);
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
    this.ctx.font = `${fontSize}px "Courier New", monospace`;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = "center";
    this.ctx.fillText(text, this.width / 2, this.height / 2 + offsetY);
  }
}
