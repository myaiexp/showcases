// The bubble field: x/y/scale motion values bound with styleEffect, and a lens transformValue per bubble
import { motionValue, springValue, styleEffect, transformValue, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';
import { cellDistance, hexCells, lensOpacity, lensScale, nearestCell, type Cell } from './hex.ts';
import { APPS, glyphSvg } from './icons.ts';

export interface Field {
  /** The draggable layer, as large as the face. */
  field: HTMLElement;
  /** One button per app; its first child (`.wm-b`) is the visible bubble and the shared layout element. */
  bubbles: HTMLButtonElement[];
  cells: Cell[];
  x: MotionValue<number>;
  y: MotionValue<number>;
  zoom: MotionValue<number>;
  /** Pixel spacing between bubble centres and the face's radius: set both when the size changes. */
  spacing: MotionValue<number>;
  radius: MotionValue<number>;
  /** The cell nearest the face's centre, as it changes. */
  nearest: MotionValue<number>;
}

/** Builds the bubbles into `field` and binds every value. Call before `drag(field)`. */
export function buildField(field: HTMLElement, live: Live): Field {
  const cells = hexCells(3);
  const x = motionValue(0);
  const y = motionValue(0);
  const zoom = springValue<number>(1, { stiffness: 260, damping: 26 });
  const spacing = motionValue(60);
  const radius = motionValue(150);

  field.innerHTML = '';
  const bubbles = cells.map((c) => {
    const app = APPS[c.i]!;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wm-cell';
    b.dataset.i = String(c.i);
    b.setAttribute('aria-label', app.name);
    b.style.setProperty('--hx', String(c.x));
    b.style.setProperty('--hy', String(c.y));
    b.style.setProperty('--hue', String(app.hue));
    b.innerHTML = `<span class="wm-b">${glyphSvg(app.glyph)}</span>`;
    field.append(b);
    return b;
  });

  // The field's own values first, so drag(field) moves x and y, not values of its own.
  live.onDispose(styleEffect(field, { x, y, scale: zoom }));

  // Per bubble: distance from the face's centre, then scale and opacity from it. No layout reads.
  cells.forEach((c, i) => {
    const dist = transformValue(() => cellDistance(c, spacing.get(), zoom.get(), x.get(), y.get()));
    const scale = transformValue(() => lensScale(dist.get(), radius.get()));
    const opacity = transformValue(() => lensOpacity(dist.get(), radius.get()));
    live.onDispose(styleEffect(bubbles[i]!, { scale, opacity }));
    live.onDispose(() => {
      for (const mv of [dist, scale, opacity]) mv.destroy();
    });
  });

  const nearest = transformValue(() => nearestCell(cells, spacing.get(), zoom.get(), x.get(), y.get()));
  live.onDispose(() => {
    for (const mv of [nearest, zoom, x, y, spacing, radius]) mv.destroy();
  });

  return { field, bubbles, cells, x, y, zoom, spacing, radius, nearest };
}
