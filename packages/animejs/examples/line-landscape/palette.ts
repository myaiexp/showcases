// Four times of day: ink-on-paper palettes, written to CSS variables on the piece's root
export type Tod = 'dawn' | 'noon' | 'dusk' | 'night';
export const TODS: Tod[] = ['dawn', 'noon', 'dusk', 'night'];

export interface Palette {
  paper: string;
  ink: string;
  far: string;
  sun: string;
  water: string;
  stars: number;
}

export const PALETTES: Record<Tod, Palette> = {
  dawn: { paper: '#f5e6d0', ink: '#3d2f3f', far: '#c08f8c', sun: '#d4553a', water: '#5b78a0', stars: 0 },
  noon: { paper: '#f6f0e0', ink: '#1f3a3d', far: '#86a6a0', sun: '#d1432a', water: '#2f6d8c', stars: 0 },
  dusk: { paper: '#f0d9bd', ink: '#3a2748', far: '#a85d78', sun: '#c63a2c', water: '#6a4f92', stars: 0 },
  night: { paper: '#1b2034', ink: '#e9dfc2', far: '#56628a', sun: '#f3e9bd', water: '#8fa4d6', stars: 0.9 },
};

export const paletteVars = (p: Palette): Record<string, string | number> => ({
  '--ll-paper': p.paper,
  '--ll-ink': p.ink,
  '--ll-far': p.far,
  '--ll-sun': p.sun,
  '--ll-water': p.water,
  '--ll-stars': p.stars,
});
