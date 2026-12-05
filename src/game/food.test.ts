import { afterEach, describe, expect, it, vi } from "vitest";

import { Food } from "./food";

describe("Food", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns its initial position", () => {
    const food = new Food({ x: 1, y: 2 });

    expect(food.getPosition()).toEqual({ x: 1, y: 2 });
  });

  it("places food inside the board and off the snake", () => {
    const food = new Food({ x: 0, y: 0 });
    const body = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ];

    expect(food.respawn(2, 2, body)).toBe(true);

    const position = food.getPosition();
    expect(position.x).toBeGreaterThanOrEqual(0);
    expect(position.x).toBeLessThan(2);
    expect(position.y).toBeGreaterThanOrEqual(0);
    expect(position.y).toBeLessThan(2);
    expect(body).not.toContainEqual(position);
  });

  it("returns false when there is no free cell", () => {
    const food = new Food({ x: 0, y: 0 });
    const body = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ];

    expect(food.respawn(2, 1, body)).toBe(false);
    expect(food.getPosition()).toEqual({ x: 0, y: 0 });
  });

  it("fills the only free cell on a nearly full board", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    const food = new Food({ x: 0, y: 0 });
    const body = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
    ];

    expect(food.respawn(3, 3, body)).toBe(true);
    expect(food.getPosition()).toEqual({ x: 2, y: 2 });
  });
});
