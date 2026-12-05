import type { Point } from "../types/types";

export class Food {
  private _position: Point;

  constructor(position: Point) {
    this._position = position;
  }

  getPosition(): Point {
    return this._position;
  }

  respawn(columns: number, rows: number, snakeBody: readonly Point[]): void {
    let newX: number;
    let newY: number;

    let isEqual = true;

    do {
      newX = Math.floor(Math.random() * columns);
      newY = Math.floor(Math.random() * rows);

      isEqual = snakeBody.some((segment) => segment.x === newX && segment.y === newY);
    } while (isEqual);

    this._position = {
      x: newX,
      y: newY,
    };
  }
}
