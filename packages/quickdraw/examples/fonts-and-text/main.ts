// Text in every FontId and size, wrapping, and geo labelScale
import { createQuickdraw, SIZE_IDS, type ColorId, type FontId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createStage } from '../../shared/stage.ts';

const FONT_ROWS: { font: FontId; color: ColorId }[] = [
  { font: 'draw', color: 'orange' },
  { font: 'sans', color: 'light-blue' },
  { font: 'serif', color: 'light-green' },
  { font: 'mono', color: 'light-violet' },
];
const COL_X = [0, 100, 215, 360];
const PARA = 'autosize: false keeps the box at w and wraps the words inside it.';
const PARA_ID = 'shape:ft-para';

const base = { typeName: 'shape' as const, rot: 0 };
const records = (w: number): ShapeRecord[] => {
  const out: ShapeRecord[] = [];
  let z = 1;
  for (const [r, row] of FONT_ROWS.entries()) {
    for (const [c, size] of SIZE_IDS.entries()) {
      out.push({
        ...base,
        id: `shape:ft-${row.font}-${size}`,
        type: 'text',
        x: COL_X[c]!,
        y: r * 62,
        z: z++,
        props: { text: size === 's' ? row.font : 'Aa', color: row.color, size, font: row.font, autosize: true, scale: 1 },
      });
    }
  }
  out.push({
    ...base,
    id: PARA_ID,
    type: 'text',
    x: 0,
    y: 280,
    z: z++,
    props: { text: PARA, color: 'black', size: 's', font: 'sans', autosize: false, w, scale: 1 },
  });
  // Geo labels: the same word, at three labelScale values.
  for (const [i, scale] of [0.6, 1, 1.5].entries()) {
    out.push({
      ...base,
      id: `shape:ft-label-${i}`,
      type: 'geo',
      x: 330 + i * 130,
      y: 290,
      z: z++,
      props: { geo: 'rectangle', w: 115, h: 90, color: 'blue', size: 's', dash: 'draw', fill: 'semi', font: 'draw', label: 'label', labelScale: scale },
    });
  }
  return out;
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Sizes s, m, l, xl across; fonts draw, sans, serif, mono down. Drag the slider to re-wrap the paragraph.' });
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
  let wrap = 220;
  store.loadSnapshot({ document: { store: Object.fromEntries(records(wrap).map((r) => [r.id, r])) } }, 'remote');
  editor.setCamera(cameraFor(editor, { x: -10, y: -10, w: 740, h: 390 }, 0.04));
  editor.setTool('select');

  const rewrap = (v: number) => {
    wrap = v;
    store.update(PARA_ID, { props: { w: v } }, 'remote');
    stage.info(`text record: autosize: false, w: ${Math.round(v)}   (the lines break to fit)\ngeo labels: label: 'label', labelScale: 0.6 / 1 / 1.5`);
  };
  stage.slider('paragraph w', { min: 90, max: 300, step: 1, value: wrap, format: (v) => `${v} px`, onInput: rewrap });
  rewrap(wrap);

  if (stage.preview) {
    // Cards: the paragraph's width breathes, so its lines keep re-flowing.
    stage.say(`autosize: false, w re-wraps the paragraph`);
    stage.frame((t) => rewrap(Math.round(190 + 100 * Math.sin(t / 1300))));
  }

  return stage.dispose;
};

export default mount;
