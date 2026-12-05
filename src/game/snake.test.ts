import { describe, expect, it } from "vitest";

import { Snake } from "./snake";

describe("Snake", () => {
  it("builds the body behind the head for the initial direction", () => {
    expect(new Snake({ x: 2, y: 2 }, 3, "RIGHT").getBody()).toEqual([
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ]);

    expect(new Snake({ x: 2, y: 2 }, 3, "LEFT").getBody()).toEqual([
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 4, y: 2 },
    ]);

    expect(new Snake({ x: 2, y: 2 }, 3, "UP").getBody()).toEqual([
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 2, y: 4 },
    ]);

    expect(new Snake({ x: 2, y: 2 }, 3, "DOWN").getBody()).toEqual([
      { x: 2, y: 2 },
      { x: 2, y: 1 },
      { x: 2, y: 0 },
    ]);
  });

  it("moves one cell and keeps its length", () => {
    const snake = new Snake({ x: 2, y: 2 }, 3, "RIGHT");

    snake.move(10, 10);

    expect(snake.getHead()).toEqual({ x: 3, y: 2 });
    expect(snake.getBody()).toHaveLength(3);
  });

  it("grows by one cell", () => {
    const snake = new Snake({ x: 2, y: 2 }, 3, "RIGHT");

    snake.move(10, 10, true);

    expect(snake.getHead()).toEqual({ x: 3, y: 2 });
    expect(snake.getBody()).toHaveLength(4);
  });

  it("wraps around the board edges", () => {
    const snake = new Snake({ x: 0, y: 0 }, 1, "UP");

    snake.move(5, 5);

    expect(snake.getHead()).toEqual({ x: 0, y: 4 });
  });

  it("ignores a reversal and accepts a perpendicular turn", () => {
    const snake = new Snake({ x: 2, y: 2 }, 3, "RIGHT");

    snake.changeDirection("LEFT");
    expect(snake.getDirection()).toBe("RIGHT");

    snake.changeDirection("UP");
    expect(snake.getDirection()).toBe("UP");
  });

  it("does not report a collision while moving straight", () => {
    const snake = new Snake({ x: 2, y: 2 }, 4, "RIGHT");

    snake.move(10, 10);
    snake.move(10, 10);

    expect(snake.hasCollidedWithSelf()).toBe(false);
  });

  it("detects a collision with the body", () => {
    const snake = new Snake({ x: 5, y: 5 }, 5, "RIGHT");

    snake.changeDirection("UP");
    snake.move(10, 10);
    snake.changeDirection("LEFT");
    snake.move(10, 10);
    snake.changeDirection("DOWN");
    snake.move(10, 10);

    expect(snake.hasCollidedWithSelf()).toBe(true);
  });
});
