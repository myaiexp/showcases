// Seven geo kinds × four fills, cycled through dash styles and wobble seeds
import { createQuickdraw, DASH_IDS, FILL_IDS, GEO_IDS, type ColorId, type DashId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const COLORS: ColorId[] = ['blue', 'violet', 'green', 'orange', 'red', 'light-blue', 'yellow'];
const CELL = 120;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 520, hint: 'Select shapes and restyle them from the toolbar.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'none',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;

  // One row per fill, one column per kind. The 'draw' dash wobbles each outline by a seed
  // taken from the shape's id, so the same props under a new id are drawn by a different hand.
  let seed = 0;
  let auto = true;
  let current: DashId = 'draw';
  const zoo = (): ShapeRecord[] =>
    FILL_IDS.flatMap((fill, row) =>
      GEO_IDS.map((geo, col) => ({
        id: `shape:zoo-${seed}-${row}-${col}`,
        typeName: 'shape' as const,
        type: 'geo' as const,
        x: col * CELL,
        y: row * CELL,
        rot: 0,
        z: row * GEO_IDS.length + col + 1,
        props: { geo, w: CELL - 22, h: CELL - 22, color: COLORS[col], size: 'm', dash: current, fill, font: 'draw' },
      })),
    );

  const reseed = () => {
    const old = store.ids();
    seed++;
    store.transact(() => {
      store.remove(old);
      zoo().forEach((r) => store.put(r));
    }, 'remote');
  };
  reseed();
  editor.fitContent({ margin: 0.04, maxZoom: 1.5 });

  // Restyling every shape is the selection path of setStyle: select all, set, let go.
  const restyle = (dash: DashId) => {
    current = dash;
    editor.selectAll();
    editor.setStyle('dash', dash);
    editor.setSelection([]);
  };

  stage.select<DashId>('dash', {
    options: DASH_IDS.map((d) => ({ value: d, label: d })),
    value: 'draw',
    onChange: (d) => {
      auto = false;
      restyle(d);
    },
  });
  stage.button('new seed', { onClick: reseed });

  stage.say(`${GEO_IDS.length} kinds (${GEO_IDS.join(', ')}) × fills ${FILL_IDS.join(' / ')}`);
  stage.play(async () => {
    while (auto) {
      for (const dash of DASH_IDS) {
        if (!auto) return;
        restyle(dash);
        stage.say(`dash: '${dash}'${dash === 'draw' ? ` · hand-drawn, seed ${seed}` : ''}`);
        await stage.wait(dash === 'draw' ? 1100 : 1500);
        if (dash === 'draw') {
          reseed();
          stage.say(`dash: 'draw' · new ids, new wobble (seed ${seed})`);
          await stage.wait(1100);
        }
      }
    }
  });

  return stage.dispose;
};

export default mount;
