// Reordering layers: move() and swap() change which layer sits on top, remove() deletes one
import { textmode, type TextmodeLayer } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Three overlapping layers; the buttons reorder them through the layer manager.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  const spec: [string, number, number, number, number][] = [
    ['A', 255, 90, 90, -0.14],
    ['B', 90, 255, 130, 0],
    ['C', 100, 150, 255, 0.14],
  ];
  const layers: TextmodeLayer[] = spec.map(([ch, r, g, b, dx]) => {
    const layer = t.layers.add();
    layer.draw(() => {
      t.clear();
      const { cols, rows } = layer.grid!;
      t.translate(dx * cols, dx * rows * 0.5);
      t.char(ch);
      t.charColor(255);
      t.cellColor(r * 0.7, g * 0.7, b * 0.7);
      t.rect(cols * 0.32, rows * 0.55);
    });
    return layer;
  });

  t.draw(() => {
    t.background(10, 10, 16);
  });

  const names = new Map(layers.map((l, i) => [l, 'ABC'[i]!]));
  const report = (): void => stage.say(`bottom to top: ${t.layers.all.map((l) => names.get(l) ?? 'base').join(' ')}`);
  // Everything goes through t.layers: swap() exchanges two layers, move() puts one at an index.
  const rotate = (): void => {
    t.layers.move(layers[0]!, t.layers.all.length - 1);
    layers.push(layers.shift()!);
    report();
  };
  stage.button('Swap bottom two', { onClick: () => (t.layers.swap(layers[0]!, layers[1]!), report()) });
  stage.button('Move bottom to top', { onClick: rotate });
  stage.button('Remove top layer', { onClick: () => layers.length > 1 && (t.layers.remove(layers.pop()!), report()) });
  if (stage.preview) stage.every(1000, () => (layers.length > 1 ? rotate() : undefined));
  report();

  return stage.dispose;
};

export default mount;
