export interface Palette {
  grid: string;
  food: string;
  snakeHead: string;
  snakeTail: string;
  text: string;
  danger: string;
  success: string;
}

const FALLBACK: Palette = {
  grid: "#ccc",
  food: "#e63946",
  snakeHead: "#1b4332",
  snakeTail: "#95d5b2",
  text: "#1b4332",
  danger: "#e63946",
  success: "#2d6a4f",
};

function readVariable(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  return styles.getPropertyValue(name).trim() || fallback;
}

export function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);

  return {
    grid: readVariable(styles, "--game-grid", FALLBACK.grid),
    food: readVariable(styles, "--game-food", FALLBACK.food),
    snakeHead: readVariable(styles, "--game-snake-head", FALLBACK.snakeHead),
    snakeTail: readVariable(styles, "--game-snake-tail", FALLBACK.snakeTail),
    text: readVariable(styles, "--game-text", FALLBACK.text),
    danger: readVariable(styles, "--game-danger", FALLBACK.danger),
    success: readVariable(styles, "--game-success", FALLBACK.success),
  };
}
