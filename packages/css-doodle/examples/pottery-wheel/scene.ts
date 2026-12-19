// Pottery wheel: the doodle source for the pot, a pure function of profile, glaze and firing
import { fillRow, glazeById } from './glazes.ts';
import { pointsRow, type Radii } from './profile.ts';

export interface PotState {
  radii: Radii;
  glaze: string;
  /** Fired pots stand still under a tilted camera; thrown ones turn on the wheel. */
  fired: boolean;
  /** The raster in px, kept near the pot area's aspect so the image is never cropped. */
  size?: { w: number; h: number };
}

export function sceneCode(s: PotState): string {
  const g = glazeById(s.glaze);
  const size = s.size ? `${s.size.w}x${s.size.h}` : '';
  const view = s.fired ? 'view: 28 30' : 'view: 40t 18';
  return `
    @grid: 1 / 100%;
    @content: @scene${size}(
      lathe {
        points: ${pointsRow(s.radii, 20)};
        ${g.rows.join(';\n        ')};
        ${fillRow(g, s.fired)};
      }
      cylinder {
        r: 1.12; height: .16; round: .03; move: 0 -.98 0;
        fill: mix(#6f675c, #9d9486, step(.5, fract(length(p.xz) * 5.5)));
      }
      cylinder { r: .42; height: .5; move: 0 -1.3 0; fill: #4a4038 }
      ${view};
      light: -.6 .9 .7 #ffc58a, .9 .1 .3 #7aa2ff * .45;
      ambient: #5a6c8c #3a2418;
      shadow: .6;
    );
  `;
}

/** A raster for a `w` x `h` area that holds the aspect and stays under `budget` pixels. */
export function rasterSize(w: number, h: number, budget: number): { w: number; h: number } {
  const k = Math.min(1, Math.sqrt(budget / Math.max(1, w * h)));
  // Rounded to 16 px so a small resize does not recompile the scene.
  const q = (v: number): number => Math.max(16, Math.round((v * k) / 16) * 16);
  return { w: q(w), h: q(h) };
}
