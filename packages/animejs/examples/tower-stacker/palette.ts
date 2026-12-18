// palette: the colour ramp that shifts with the tower's height
export const HUE0 = 205;
export const hueAt = (level: number): number => HUE0 + level * 8;

export interface FaceColours {
  top: string;
  front: string;
  right: string;
}

export function facesAt(level: number): FaceColours {
  const h = hueAt(level) % 360;
  const s = 68 + Math.sin(level * 0.3) * 8;
  return {
    top: `hsl(${h} ${s}% 70%)`,
    front: `hsl(${h} ${s}% 56%)`,
    right: `hsl(${h + 6} ${s + 4}% 42%)`,
  };
}

export const skyAt = (hue: number): string =>
  `linear-gradient(180deg, hsl(${hue + 20} 42% 22%) 0%, hsl(${hue} 46% 12%) 62%, hsl(${hue - 14} 50% 7%) 100%)`;
