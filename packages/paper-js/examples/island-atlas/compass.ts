// The compass rose, built from booleans: a subtracted ring, kites split into light and dark halves
import paper from 'paper';
import { INK, PAPER, RED } from './palette.ts';

export const COMPASS_R = 50;

export interface Compass {
  group: paper.Group;
  /** Adds the "N" once the fonts are loaded; harmless to call again. */
  mark(): void;
}

const P = (x: number, y: number): paper.Point => new paper.Point(x, y);

/** One point of the rose pointing north from the origin: its light half and its dark half. */
function kite(length: number, half: number): { light: paper.PathItem; dark: paper.PathItem } {
  const shape = new paper.Path({ segments: [P(0, -length), P(half, -length * 0.2), P(0, 0), P(-half, -length * 0.2)], closed: true, insert: false });
  const right = new paper.Path.Rectangle({ from: P(0, -length - 4), to: P(half + 4, 2), insert: false });
  const dark = shape.intersect(right, { insert: false });
  const light = shape.subtract(right, { insert: false });
  return { light, dark };
}

export function createCompass(into: paper.Group): Compass {
  const group = new paper.Group({ applyMatrix: false });
  into.addChild(group);
  const disc = new paper.Path.Circle({ center: P(0, 0), radius: COMPASS_R + 16 });
  disc.fillColor = new paper.Color(PAPER);
  disc.fillColor.alpha = 0.92;
  disc.strokeColor = new paper.Color(INK);
  disc.strokeWidth = 1.2;
  group.addChild(disc);
  // The ring: a circle with a smaller circle subtracted from it.
  const outer = new paper.Path.Circle({ center: P(0, 0), radius: COMPASS_R, insert: false });
  const inner = new paper.Path.Circle({ center: P(0, 0), radius: COMPASS_R - 3.5, insert: false });
  const ring = outer.subtract(inner, { insert: false });
  ring.fillColor = new paper.Color(INK);
  group.addChild(ring);
  for (let i = 0; i < 32; i++) {
    const tick = new paper.Path.Line({ from: P(0, -(COMPASS_R - 3.5)), to: P(0, -(COMPASS_R - (i % 4 ? 8 : 11))) });
    tick.rotate(i * 11.25, P(0, 0));
    tick.strokeColor = new paper.Color(INK);
    tick.strokeWidth = 0.7;
    group.addChild(tick);
  }
  const points = [
    { length: COMPASS_R - 7, half: 8, angles: [0, 90, 180, 270] },
    { length: (COMPASS_R - 7) * 0.62, half: 5.5, angles: [45, 135, 225, 315] },
  ];
  for (const { length, half, angles } of points) {
    const { light, dark } = kite(length, half);
    for (const angle of angles) {
      const north = angle === 0;
      for (const [piece, fill] of [[light, PAPER], [dark, north ? RED : INK]] as const) {
        const copy = piece.clone({ insert: false });
        copy.rotate(angle, P(0, 0));
        copy.fillColor = new paper.Color(fill);
        copy.strokeColor = new paper.Color(INK);
        copy.strokeWidth = 0.8;
        group.addChild(copy);
      }
    }
  }
  const hub = new paper.Path.Circle({ center: P(0, 0), radius: 2.2 });
  hub.fillColor = new paper.Color(INK);
  group.addChild(hub);
  let marked = false;
  return {
    group,
    mark() {
      if (marked) return;
      marked = true;
      const n = new paper.PointText({ point: P(0, -(COMPASS_R + 5)), content: 'N', justification: 'center' });
      n.fontFamily = 'Lora';
      n.fontStyle = 'italic';
      n.fontWeight = 700;
      n.fontSize = 14;
      n.fillColor = new paper.Color(RED);
      group.addChild(n);
    },
  };
}
