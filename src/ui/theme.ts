import type { Palette } from "../types";
import type { Game } from "../game/game";

type Theme = "light" | "dark";

const FALLBACK: Palette = {
  grid: "#f1f3ea",
  food: "#d52d50",
  snakeHead: "#285943",
  snakeTail: "#7fa083",
  text: "#263238",
  danger: "#c62828",
  success: "#2e7d32",
};

interface ThemeControls {
  toggleButton: HTMLButtonElement;
  sunIcon: SVGElement;
  moonIcon: SVGElement;
}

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

export function setupTheme(game: Game, controls: ThemeControls): void {
  const themeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const savedTheme = localStorage.getItem("theme");
  let theme: Theme =
    savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : themeQuery.matches
        ? "dark"
        : "light";

  function applyTheme(nextTheme: Theme, persist = false): void {
    theme = nextTheme;
    document.documentElement.dataset.theme = theme;

    const isDark = theme === "dark";
    controls.toggleButton.setAttribute("aria-checked", String(isDark));
    controls.toggleButton.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    controls.sunIcon.toggleAttribute("hidden", isDark);
    controls.moonIcon.toggleAttribute("hidden", !isDark);

    if (persist) {
      localStorage.setItem("theme", theme);
    }

    game.applyPalette(readPalette());
  }

  applyTheme(theme);

  controls.toggleButton.addEventListener("click", () => {
    applyTheme(theme === "dark" ? "light" : "dark", true);
  });

  themeQuery.addEventListener("change", () => {
    if (!localStorage.getItem("theme")) {
      applyTheme(themeQuery.matches ? "dark" : "light");
    }
  });
}
