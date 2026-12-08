// The bend prop animated on arrows and lines
import { createQuickdraw, SIZE_IDS, type DashId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

const ARROW_X = 20;
const LINE_X = 360;
const DASHES: DashId[] = ['solid', 'dashed', 'dotted'];
const arrowId = (i: number) => `shape:al-arrow-${i}`;
const lineId = (i: number) => `shape:al-line-${i}`;

const base = { typeName: 'shape' as const, rot: 0 };
const records = (): ShapeRecord[] => [
  ...SIZE_IDS.map((size, i): ShapeRecord => ({
    ...base,
    id: arrowId(i),
    type: 'arrow',
    x: ARROW_X,
    y: 50 + i * 80,
    z: i + 1,
    props: { dx: 300, dy: 0, bend: 0, color: (['light-blue', 'light-green', 'orange', 'light-red'] as const)[i]!, size, dash: 'solid' },
  })),
  ...DASHES.map((dash, i): ShapeRecord => ({
    ...base,
    id: lineId(i),
    type: 'line',
    x: LINE_X,
    y: 70 + i * 100,
    z: 10 + i,
    props: { dx: 260, dy: 0, bend: 0, color: 'violet', size: 'm', dash },
  })),
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Arrows (sizes s to xl) on the left, lines (solid, dashed, dotted) on the right. Bend is a number: positive curves one way, negative the other.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  const { store } = editor;
  store.loadSnapshot({ document: { store: Object.fromEntries(records().map((r) => [r.id, r])) } }, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 330 }, 0.05));
  editor.setTool('select');

  let amplitude = 45;
  let speed = 1;
  let auto = true;
  let manual = 0;
  const ids = [...SIZE_IDS.map((_, i) => arrowId(i)), ...DASHES.map((_, i) => lineId(i))];
  // One transaction per frame: every shape gets its own phase of the same wave.
  const setBend = (t: number) => {
    store.transact(() => {
      for (const [i, id] of ids.entries()) {
        const bend = auto ? amplitude * Math.sin(t * speed + i * 0.55) : manual;
        store.update(id, { props: { bend } }, 'remote');
      }
    }, 'remote');
  };
  stage.slider('bend (when paused)', {
    min: -80,
    max: 80,
    step: 1,
    value: 0,
    onInput: (v) => {
      manual = v;
      if (!auto) setBend(0);
    },
  });
  stage.slider('amplitude', { min: 0, max: 80, step: 1, value: amplitude, onInput: (v) => (amplitude = v) });
  stage.slider('speed', { min: 0.2, max: 4, step: 0.1, value: speed, onInput: (v) => (speed = v) });
  stage.toggle('animate', { checked: true, onChange: (on) => { auto = on; if (!on) setBend(0); } });

  stage.frame((ms) => {
    if (!auto) return;
    const t = ms / 1000;
    setBend(t);
    const first = store.get(arrowId(0)) as ShapeRecord;
    stage.info(`store.update(id, { props: { bend } })\narrow bend = ${(first.props.bend as number).toFixed(1)}   size s..xl on the left, dash solid/dashed/dotted on the right`);
    if (stage.preview) stage.say(`bend ${(first.props.bend as number).toFixed(0)}`);
  });

  return stage.dispose;
};

export default mount;
