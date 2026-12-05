import { describe, expect, it, vi } from "vitest";

import { InputController } from "./input";

interface FakeEvent {
  key: string;
  code: string;
  preventDefault: ReturnType<typeof vi.fn>;
}

class FakeDocument {
  listener: ((event: KeyboardEvent) => void) | null = null;

  addEventListener(type: string, listener: (event: KeyboardEvent) => void): void {
    if (type === "keydown") {
      this.listener = listener;
    }
  }

  removeEventListener(type: string): void {
    if (type === "keydown") {
      this.listener = null;
    }
  }

  dispatch(event: FakeEvent): void {
    this.listener?.(event as unknown as KeyboardEvent);
  }
}

function createEvent(key: string, code: string): FakeEvent {
  return { key, code, preventDefault: vi.fn() };
}

function setup(handled = true) {
  const handler = vi.fn(() => handled);
  const target = new FakeDocument();
  const controller = new InputController(handler, target as unknown as Document);

  return { controller, handler, target };
}

describe("InputController", () => {
  it("maps arrow keys to directions", () => {
    const { handler, target } = setup();
    const cases = [
      ["ArrowUp", "ArrowUp", "UP"],
      ["ArrowDown", "ArrowDown", "DOWN"],
      ["ArrowLeft", "ArrowLeft", "LEFT"],
      ["ArrowRight", "ArrowRight", "RIGHT"],
    ] as const;

    for (const [key, code, direction] of cases) {
      target.dispatch(createEvent(key, code));
      expect(handler).toHaveBeenLastCalledWith({ type: "direction", direction });
    }
  });

  it("maps wasd regardless of letter case", () => {
    const { handler, target } = setup();
    const cases = [
      ["w", "KeyW", "UP"],
      ["S", "KeyS", "DOWN"],
      ["a", "KeyA", "LEFT"],
      ["D", "KeyD", "RIGHT"],
    ] as const;

    for (const [key, code, direction] of cases) {
      target.dispatch(createEvent(key, code));
      expect(handler).toHaveBeenLastCalledWith({ type: "direction", direction });
    }
  });

  it("maps pause keys", () => {
    const { handler, target } = setup();

    target.dispatch(createEvent("p", "KeyP"));
    expect(handler).toHaveBeenLastCalledWith({ type: "toggle-pause" });

    target.dispatch(createEvent("Escape", "Escape"));
    expect(handler).toHaveBeenLastCalledWith({ type: "toggle-pause" });
  });

  it("maps restart keys", () => {
    const { handler, target } = setup();

    target.dispatch(createEvent(" ", "Space"));
    expect(handler).toHaveBeenLastCalledWith({ type: "restart" });

    target.dispatch(createEvent("Enter", "Enter"));
    expect(handler).toHaveBeenLastCalledWith({ type: "restart" });
  });

  it("ignores unrelated keys", () => {
    const { handler, target } = setup();

    target.dispatch(createEvent("q", "KeyQ"));
    target.dispatch(createEvent("Tab", "Tab"));

    expect(handler).not.toHaveBeenCalled();
  });

  it("prevents the default action only for handled intents", () => {
    const handled = setup(true);
    const handledEvent = createEvent("ArrowUp", "ArrowUp");
    handled.target.dispatch(handledEvent);
    expect(handledEvent.preventDefault).toHaveBeenCalledTimes(1);

    const unhandled = setup(false);
    const unhandledEvent = createEvent("ArrowUp", "ArrowUp");
    unhandled.target.dispatch(unhandledEvent);
    expect(unhandledEvent.preventDefault).not.toHaveBeenCalled();
  });

  it("stops listening after destroy", () => {
    const { controller, handler, target } = setup();

    controller.destroy();
    target.dispatch(createEvent("ArrowUp", "ArrowUp"));

    expect(handler).not.toHaveBeenCalled();
  });
});
