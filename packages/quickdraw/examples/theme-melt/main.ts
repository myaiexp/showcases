// A colorful board flips theme with the editor crossfade
import { COLOR_IDS, createQuickdraw, THEMES, type ColorId, type FillId, type GeoId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { loops, trail } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const KINDS: GeoId[] = ['rectangle', 'ellipse', 'star', 'hexagon', 'cloud', 'diamond'];
const FILLS: FillId[] = ['solid', 'semi', 'pattern'];

// A mosaic of all twelve names, a pen signature across it, a sticky note and a highlighter band.
const board = (): ShapeRecord[] => {
  const recs: ShapeRecord[] = COLOR_IDS.map((color, i) => ({
    id: `shape:melt-${color}`,
    typeName: 'shape',
    type: 'geo',
    x: (i % 4) * 150,
    y: Math.floor(i / 4) * 125,
    rot: 0,
    z: i + 1,
    props: { geo: KINDS[i % KINDS.length]!, w: 130, h: 105, color, size: 'm', dash: 'draw', fill: FILLS[i % FILLS.length]!, font: 'draw', label: '' },
  }));
  recs.push(
    {
      id: 'shape:melt-band',
      typeName: 'shape',
      type: 'highlight',
      x: 10,
      y: 180,
      rot: 0,
      z: 20,
      props: { pts: trail([[0, 0], [300, 6], [580, -4]]), color: 'yellow', size: 'xl', done: true },
    },
    {
      id: 'shape:melt-pen',
      typeName: 'shape',
      type: 'draw',
      x: 40,
      y: 190,
      rot: 0,
      z: 21,
      props: { pts: trail(loops(520, 60, 6), (t) => 0.3 + 0.5 * Math.sin(t * Math.PI)), color: 'black', size: 'l', dash: 'draw', done: true },
    },
    {
      id: 'shape:melt-note',
      typeName: 'shape',
      type: 'note',
      x: 395,
      y: 40,
      rot: 0.06,
      z: 22,
      props: { text: 'paper changes, names stay', color: 'yellow', size: 'm', font: 'draw', scale: 0.8 },
    },
  );
  return recs;
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every few seconds the theme flips. The records never change: only what their names resolve to.' });
  const { editor } = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  editor.store.loadSnapshot({ document: { store: Object.fromEntries(board().map((r) => [r.id, r])) } }, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 580, h: 365 }, 0.04));
  editor.setTool('select');

  // What actually changed, read from THEMES: the paper, the ink of 'black' and the stroke of 'blue'.
  const describe = () => {
    const to = editor.theme;
    const from = THEMES[to.id === 'dark' ? 'light' : 'dark'];
    const b = (c: ColorId, t: typeof to) => t.colors[c].stroke;
    return {
      short: `paper ${from.background} -> ${to.background}`,
      long:
        `setTheme('${to.id}')\npaper    ${from.background} -> ${to.background}\n` +
        `'black'  ${b('black', from)} -> ${b('black', to)}\n'blue'   ${b('blue', from)} -> ${b('blue', to)}\n` +
        `'yellow' fill ${from.colors.yellow.fill} -> ${to.colors.yellow.fill}\n0 records changed`,
    };
  };
  const flip = () => {
    editor.setTheme(editor.theme.id === 'dark' ? 'light' : 'dark');
    const d = describe();
    stage.say(`setTheme('${editor.theme.id}'): ${d.short}`);
    stage.info(d.long);
  };

  let auto = true;
  stage.toggle('flip on a timer', { checked: true, onChange: (on) => (auto = on) });
  stage.button('Flip now', { onClick: flip });
  stage.say('same records, one theme call');
  stage.every(stage.preview ? 3200 : 4200, () => {
    if (auto) flip();
  });

  return stage.dispose;
};

export default mount;
