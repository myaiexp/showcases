// Three named squares sharing two colour slots, so a theme restyles all of them at once
import { animation, EASE, fill, group, keys, rect, rgb, shapeLayer, stroke, value } from '../../shared/lottie.ts';
import { slot } from '../../shared/slots-lab.ts';

export const ZONES = ['left', 'middle', 'right'] as const;
const x = { left: 55, middle: 150, right: 245 };

/** 300×200: `tint` fills the squares, `rim` outlines them; each pulses a third of a loop apart. */
export function themeScene() {
  return animation({
    w: 300, h: 200, fr: 60, op: 180, nm: 'theme squares',
    layers: ZONES.map((name, i) =>
      shapeLayer(
        name,
        [group(name, [
          rect([76, 76], [0, 0], 14),
          fill(slot(value(rgb('#4f6df5')), 'tint')),
          stroke(slot(value(rgb('#e8ecf3')), 'rim'), 5),
        ], { s: keys([[0, [100, 100]], [i * 40 + 30, [112, 112]], [i * 40 + 60, [100, 100]], [180, [100, 100]]], EASE.inOut) })],
        { p: [x[name], 100] },
      ),
    ),
  });
}
