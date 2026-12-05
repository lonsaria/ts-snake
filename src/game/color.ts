type Rgb = [number, number, number];

function parseHex(color: string): Rgb | null {
  const value = color.trim().replace(/^#/, "");
  const normalized =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;

  if (!/^[0-9a-f]{6}$/i.test(normalized)) {
    return null;
  }

  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function toHex(r: number, g: number, b: number): string {
  const channels = [r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, "0"));

  return `#${channels.join("")}`;
}

export function buildRamp(from: string, to: string, steps: number): string[] {
  const start = parseHex(from);
  const end = parseHex(to);

  if (!start || !end || steps <= 0) {
    return [from];
  }

  const ramp: string[] = [];

  for (let index = 0; index < steps; index++) {
    const t = steps === 1 ? 0 : index / (steps - 1);

    ramp.push(
      toHex(
        start[0] + (end[0] - start[0]) * t,
        start[1] + (end[1] - start[1]) * t,
        start[2] + (end[2] - start[2]) * t
      )
    );
  }

  return ramp;
}
