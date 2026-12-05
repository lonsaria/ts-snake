import type { Point, Direction } from "../types";

export const OPPOSITE_DIRECTIONS: Readonly<Record<Direction, Direction>> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

const DELTAS: Readonly<Record<Direction, Point>> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export class Snake {
  private body: Point[];
  private direction: Direction;

  constructor(startPoint: Point, initialLength: number, initialDirection: Direction) {
    this.direction = initialDirection;

    this.body = [];

    for (let i = 0; i < initialLength; i++) {
      switch (this.direction) {
        case "UP":
          this.body[i] = { x: startPoint.x, y: startPoint.y + i };
          break;
        case "DOWN":
          this.body[i] = { x: startPoint.x, y: startPoint.y - i };
          break;
        case "LEFT":
          this.body[i] = { x: startPoint.x + i, y: startPoint.y };
          break;
        case "RIGHT":
          this.body[i] = { x: startPoint.x - i, y: startPoint.y };
      }
    }
  }

  getHead(): Point {
    return this.body[0]!;
  }

  getBody(): readonly Point[] {
    return this.body;
  }

  getDirection(): Direction {
    return this.direction;
  }

  changeDirection(newDirection: Direction): void {
    if (newDirection !== OPPOSITE_DIRECTIONS[this.direction]) {
      this.direction = newDirection;
    }
  }

  move(columns: number, rows: number, shouldGrow: boolean = false): void {
    const head = this.getHead();
    const delta = DELTAS[this.direction];
    const newHead = {
      x: (head.x + delta.x + columns) % columns,
      y: (head.y + delta.y + rows) % rows,
    };

    this.body.unshift(newHead);

    if (!shouldGrow) {
      this.body.pop();
    }
  }

  hasCollidedWithSelf(): boolean {
    const head = this.getHead();

    for (let i = 1; i < this.body.length; i++) {
      const segment = this.body[i]!;
      if (segment.x === head.x && segment.y === head.y) {
        return true;
      }
    }

    return false;
  }
}
