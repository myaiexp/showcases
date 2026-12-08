// The same twelve color names on a light and a dark board
import { COLOR_IDS, createQuickdraw, Store, THEMES, type ColorId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { trail, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

// One swatch: a solid box labelled with the name, a pen underline and a semi-filled blob, all the same name.
const swatch = (color: ColorId, i: number): ShapeRecord[] => {
  const x = (i % 6) * 112;
  const y = Math.floor(i / 6) * 118;
  const z = i * 3;
  const base = { typeName: 'shape' as const, rot: 0 };
  return [
    {
      ...base,
      id: `shape:sw-${color}`,
      type: 'geo',
      x,
      y,
      z: z + 1,
      props: { geo: 'rectangle', w: 100, h: 52, color, size: 'm', dash: 'draw', fill: 'solid', font: 'sans', label: color, labelScale: 0.55 },
    },
    {
      ...base,
      id: `shape:sw-${color}-line`,
      type: 'draw',
      x,
      y: y + 68,
      z: z + 2,
      props: { pts: trail(wave(100, 5, 2, 24)), color, size: 'm', dash: 'draw', done: true },
    },
    {
      ...base,
      id: `shape:sw-${color}-blob`,
      type: 'geo',
      x: x + 30,
      y: y + 80,
      z: z + 3,
      props: { geo: 'ellipse', w: 40, h: 24, color, size: 's', dash: 'draw', fill: 'semi', font: 'draw', label: '' },
    },
  ];
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    direction: 'column',
    hint: 'Same records, same store, two boards. Pick a color to compare what its name resolves to.',
  });
  const store = new Store();
  const light = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'light' }),
      store,
      theme: 'light',
      grid: 'none',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const dark = stage.own(
    createQuickdraw({
      container: stage.pane({ label: 'dark' }),
      store,
      theme: 'dark',
      grid: 'none',
      hideUi: true,
      watermark: false,
    }),
  );
  const view = { x: -6, y: -6, w: 690, h: 236 };
  for (const b of [light, dark]) b.editor.setCamera(cameraFor(b.editor, view, 0.03));

  const readout = (name: ColorId) => {
    const row = (id: 'light' | 'dark') => {
      const c = THEMES[id].colors[name];
      return `${id.padEnd(5)} stroke ${c.stroke}  fill ${c.fill}  note ${c.note}`;
    };
    stage.info(`THEMES.light.colors['${name}'] / THEMES.dark.colors['${name}']\n${row('light')}\n${row('dark')}`);
  };
  stage.select<ColorId>('color', {
    options: COLOR_IDS.map((c) => ({ value: c, label: c })),
    value: 'blue',
    onChange: (name) => {
      readout(name);
      for (const b of [light, dark]) b.editor.setSelection([`shape:sw-${name}`]);
    },
  });
  stage.button('Swap themes', {
    onClick: () => {
      const a = light.editor.theme.id;
      light.editor.setTheme(dark.editor.theme.id);
      dark.editor.setTheme(a);
    },
  });
  readout('blue');

  stage.play(async () => {
    if (!stage.preview) {
      store.loadSnapshot({ document: { store: Object.fromEntries(COLOR_IDS.flatMap(swatch).map((r) => [r.id, r])) } }, 'remote');
      return;
    }
    for (;;) {
      store.loadSnapshot({ document: { store: {} } }, 'remote');
      for (const [i, color] of COLOR_IDS.entries()) {
        store.transact(() => swatch(color, i).forEach((r) => store.put(r, 'remote')), 'remote');
        stage.say(`color: '${color}'`);
        await stage.wait(260);
      }
      stage.say('twelve names, two papers');
      await stage.wait(2600);
    }
  });

  return stage.dispose;
};

export default mount;
