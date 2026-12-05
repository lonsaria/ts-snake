import type { Point, Direction } from "../types";

export const OPPOSITE_DIRECTIONS: Readonly<Record<Direction, Direction>> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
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
    return [...this.body];
  }

  teleportTo(point: Point, columns: number, rows: number): void {
    const head = this.getHead();

    const deltaX = point.x - head.x;
    const deltaY = point.y - head.y;

    this.body = this.body.map((segment) => ({
      x: (segment.x + deltaX + columns) % columns,
      y: (segment.y + deltaY + rows) % rows,
    }));
  }

  getDirection(): Direction {
    return this.direction;
  }

  changeDirection(newDirection: Direction): void {
    if (newDirection !== OPPOSITE_DIRECTIONS[this.direction]) {
      this.direction = newDirection;
    }
  }

  move(shouldGrow: boolean = false): void {
    const head = this.getHead();

    const deltas: Record<Direction, Point> = {
      UP: { x: 0, y: -1 },
      DOWN: { x: 0, y: 1 },
      LEFT: { x: -1, y: 0 },
      RIGHT: { x: 1, y: 0 },
    };

    const delta = deltas[this.direction];
    const newHead = { x: head.x + delta.x, y: head.y + delta.y };

    this.body.unshift(newHead);

    if (!shouldGrow) {
      this.body.pop();
    }
  }

  hasCollidedWithSelf(): boolean {
    const head = this.getHead();
    return this.body.slice(1).some((segment) => segment.x === head.x && segment.y === head.y);
  }
}
