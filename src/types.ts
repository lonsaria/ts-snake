export interface Point {
  readonly x: number;
  readonly y: number;
}

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export interface Palette {
  grid: string;
  food: string;
  snakeHead: string;
  snakeTail: string;
  text: string;
  danger: string;
  success: string;
}

export type InputIntent =
  | { readonly type: "direction"; readonly direction: Direction }
  | { readonly type: "toggle-pause" }
  | { readonly type: "restart" };
