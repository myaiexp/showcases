// Avatars drawn in code from a seed: a tinted disc, a sun and two hills, then the initial
const hue = (seed: number, k: number): number => (seed * 47 + k * 83) % 360;

/** SVG markup for a round avatar. No ids, so many can share a page. */
export function avatarSvg(seed: number, name: string): string {
  const a = hue(seed, 0);
  const b = hue(seed, 1);
  const sun = 18 + (seed % 5) * 7;
  const hill = 52 + (seed % 4) * 4;
  const initial = name.trim().charAt(0).toUpperCase();
  return `<svg viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" fill="hsl(${a} 55% 38%)"/>
    <circle cx="${sun}" cy="${14 + (seed % 3) * 3}" r="7" fill="hsl(${b} 80% 72%)" opacity="0.85"/>
    <path d="M0 ${hill - 10}Q16 ${hill - 24} 30 ${hill - 12}T48 ${hill - 16}V48H0Z" fill="hsl(${a} 45% 28%)"/>
    <path d="M0 ${hill}Q20 ${hill - 12} 48 ${hill - 4}V48H0Z" fill="hsl(${b} 40% 22%)"/>
    <text x="24" y="31" text-anchor="middle" font-size="19" font-weight="700" fill="#fff" fill-opacity="0.92" font-family="ui-rounded, ui-sans-serif, system-ui, sans-serif">${initial}</text>
  </svg>`;
}
