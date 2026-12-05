import type { Direction, InputIntent } from "../types";

const KEY_TO_DIRECTION: Readonly<Record<string, Direction>> = {
  arrowup: "UP",
  arrowdown: "DOWN",
  arrowleft: "LEFT",
  arrowright: "RIGHT",
  w: "UP",
  s: "DOWN",
  a: "LEFT",
  d: "RIGHT",
};

export class InputController {
  private readonly handler: (intent: InputIntent) => boolean;
  private readonly target: Document;

  constructor(handler: (intent: InputIntent) => boolean, target: Document = document) {
    this.handler = handler;
    this.target = target;
    this.target.addEventListener("keydown", this.handleKeyDown);
  }

  destroy(): void {
    this.target.removeEventListener("keydown", this.handleKeyDown);
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    let intent: InputIntent | null = null;

    if (event.code === "KeyP" || event.key === "Escape") {
      intent = { type: "toggle-pause" };
    } else if (event.key === " " || event.key === "Enter") {
      intent = { type: "restart" };
    } else {
      const direction = KEY_TO_DIRECTION[event.key.toLowerCase()];

      if (direction) {
        intent = { type: "direction", direction };
      }
    }

    if (intent && this.handler(intent)) {
      event.preventDefault();
    }
  };
}
