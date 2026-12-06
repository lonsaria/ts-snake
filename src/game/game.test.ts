import { afterEach, describe, expect, it, vi } from "vitest";

import { Game } from "./game";
import { Renderer } from "./renderer";

vi.mock("./renderer", () => ({
  Renderer: class {
    getColumns(): number {
      return 4;
    }

    getRows(): number {
      return 4;
    }

    getCenter(): { x: number; y: number } {
      return { x: 2, y: 2 };
    }

    setPalette(): void {}
    clear(): void {}
    drawGrid(): void {}
    drawDimmer(): void {}
    drawCircle(): void {}
    drawSnake(): void {}
    drawText(): void {}
  },
}));

vi.mock("./input", () => ({
  InputController: class {
    destroy(): void {}
  },
}));

describe("Game score", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("increments for food and keeps the best score after restarting", () => {
    let scheduledFrame: FrameRequestCallback | undefined;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      scheduledFrame = callback;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.spyOn(Math, "random").mockReturnValue(8 / 13);

    const scoreChanges: Array<[number, number]> = [];
    const game = new Game(
      {} as HTMLCanvasElement,
      20,
      {
        grid: "",
        food: "",
        snakeHead: "",
        snakeTail: "",
        text: "",
        danger: "",
        success: "",
      },
      (score, bestScore) => scoreChanges.push([score, bestScore])
    );

    const advanceFrame = (timestamp: number): void => {
      if (!scheduledFrame) {
        throw new Error("No animation frame was scheduled");
      }

      scheduledFrame(timestamp);
    };

    game.start();
    advanceFrame(0);
    advanceFrame(150);
    advanceFrame(300);

    expect(game.score).toBe(1);
    expect(game.bestScore).toBe(1);
    expect(scoreChanges.at(-1)).toEqual([1, 1]);

    game.restart();

    expect(game.score).toBe(0);
    expect(game.bestScore).toBe(1);
    expect(scoreChanges.at(-1)).toEqual([0, 1]);

    game.destroy();
  });
});

describe("Game overlays", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("dims the board before drawing the pause text", () => {
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});

    const drawDimmer = vi.spyOn(Renderer.prototype, "drawDimmer");
    const drawText = vi.spyOn(Renderer.prototype, "drawText");
    const game = new Game(
      {} as HTMLCanvasElement,
      20,
      {
        grid: "",
        food: "",
        snakeHead: "",
        snakeTail: "",
        text: "white",
        danger: "",
        success: "",
      },
      () => {}
    );

    game.start();
    game.togglePause();

    expect(drawDimmer).toHaveBeenCalledOnce();
    expect(drawDimmer.mock.invocationCallOrder[0]).toBeLessThan(
      drawText.mock.invocationCallOrder[0]!
    );
    expect(drawText).toHaveBeenCalledWith("PAUSED", "white", 40);

    game.destroy();
  });
});
