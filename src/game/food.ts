import type { Point } from "../types";

export class Food {
  private _position: Point;

  constructor(position: Point) {
    this._position = position;
  }

  getPosition(): Point {
    return this._position;
  }

  respawn(columns: number, rows: number, snakeBody: readonly Point[]): boolean {
    const occupied = new Set(snakeBody.map((segment) => segment.y * columns + segment.x));
    const free: Point[] = [];

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        if (!occupied.has(y * columns + x)) {
          free.push({ x, y });
        }
      }
    }

    if (free.length === 0) {
      return false;
    }

    const index = Math.floor(Math.random() * free.length);
    this._position = free[index]!;
    return true;
  }
}
