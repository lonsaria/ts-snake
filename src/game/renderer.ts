import type { Point } from "../types/types";

export class Renderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly cellSize: number;
  private readonly columns: number;
  private readonly rows: number;

  constructor(canvas: HTMLCanvasElement, cellSize: number) {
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
    // Set grid line style
    this.ctx.strokeStyle = "#ccc";
    this.ctx.lineWidth = 1;

    // Draw vertical lines
    for (let x = 0; x <= this.columns; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * this.cellSize, 0);
      this.ctx.lineTo(x * this.cellSize, this.ctx.canvas.height);
      this.ctx.stroke();
    }

    // Draw horizontal lines
    for (let y = 0; y <= this.rows; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * this.cellSize);
      this.ctx.lineTo(this.ctx.canvas.width, y * this.cellSize);
      this.ctx.stroke();
    }
  }

  drawCell(point: Point, color: string, padding: number = 1): void {
    const pixelX = point.x * this.cellSize + padding;
    const pixelY = point.y * this.cellSize + padding;
    const size = this.cellSize - padding * 2;

    this.ctx.fillStyle = color;
    this.ctx.fillRect(pixelX, pixelY, size, size);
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

  drawText(text: string, color: string, fontSize: number = 30): void {
    this.ctx.font = `${fontSize}px sans-serif`;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = "center";
    this.ctx.fillText(text, this.ctx.canvas.width / 2, this.ctx.canvas.height / 2);
  }
}
