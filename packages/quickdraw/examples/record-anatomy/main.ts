// One record of each shape type, selected in turn, with its JSON in the readout
import { createQuickdraw, type AssetRecord, type BoardRecord, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { trail, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

// A small picture made in code, so the image record has a real asset and no network is involved.
const paintAsset = (): AssetRecord => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 48;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 64, 48);
    grad.addColorStop(0, '#4dabf7');
    grad.addColorStop(1, '#f1ac4b');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 48);
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(44, 16, 9, 0, Math.PI * 2);
    g.fill();
  }
  return { id: 'asset:anatomy', typeName: 'asset', src: c.toDataURL('image/png'), w: 64, h: 48 };
};

const shape = (type: ShapeRecord['type'], x: number, y: number, z: number, props: ShapeRecord['props']): ShapeRecord => ({
  id: `shape:anatomy-${type}`,
  typeName: 'shape',
  type,
  x,
  y,
  rot: 0,
  z,
  props,
});

const SHAPES: ShapeRecord[] = [
  shape('draw', 20, 50, 1, { pts: trail(wave(110, 14, 1.5, 16), (t) => 0.3 + 0.5 * t), color: 'red', size: 'm', dash: 'draw', done: true }),
  shape('highlight', 190, 60, 2, { pts: trail([[0, 0], [60, 3], [130, -2]]), color: 'yellow', size: 'l', done: true }),
  shape('geo', 360, 20, 3, { geo: 'hexagon', w: 120, h: 90, color: 'violet', size: 'm', dash: 'draw', fill: 'semi', font: 'draw', label: 'geo' }),
  shape('arrow', 530, 40, 4, { dx: 100, dy: 30, bend: -18, color: 'green', size: 'm', dash: 'solid' }),
  shape('line', 20, 220, 5, { dx: 130, dy: -40, bend: 14, color: 'blue', size: 'm', dash: 'dashed' }),
  shape('text', 190, 190, 6, { text: 'text', color: 'black', size: 'l', font: 'draw', autosize: true, scale: 1 }),
  shape('note', 360, 170, 7, { text: 'a note', color: 'yellow', size: 'm', font: 'draw', scale: 0.55 }),
  shape('image', 530, 190, 8, { w: 100, h: 75, assetId: 'asset:anatomy' }),
];

// A record as readable source: top-level fields on a line each, props one per line, long arrays cut short.
const show = (rec: BoardRecord): string => {
  const cut = (v: unknown): string => {
    const s = JSON.stringify(v, (_, x: unknown) =>
      Array.isArray(x) && x.length > 9 ? [...x.slice(0, 9), `... ${x.length} numbers`] : typeof x === 'string' && x.length > 44 ? `${x.slice(0, 40)}...` : x,
    );
    return s ?? 'undefined';
  };
  if (rec.typeName === 'asset') return Object.entries(rec).map(([k, v]) => `  ${k}: ${cut(v)}`).join('\n');
  const { props, ...top } = rec;
  const head = Object.entries(top).map(([k, v]) => `  ${k}: ${cut(v)}`);
  const body = Object.entries(props).map(([k, v]) => `    ${k}: ${cut(v)}`);
  return `{\n${head.join(',\n')},\n  props: {\n${body.join(',\n')}\n  }\n}`;
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click any shape to read its record, or let it cycle.' });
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
  const asset = paintAsset();
  store.loadSnapshot({ document: { store: Object.fromEntries([asset, ...SHAPES].map((r) => [r.id, r])) } }, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 5, w: 650, h: 275 }));
  editor.setTool('select');

  // The readout follows the selection, whether the script or the reader made it.
  const onSelect = () => {
    const id = [...editor.selection][0];
    const rec = id ? store.get(id) : undefined;
    if (!rec) return;
    if (rec.typeName === 'shape') {
      const keys = Object.keys(rec.props).join(', ');
      stage.say(`type '${rec.type}': props are ${keys}`);
      let text = `store.get('${rec.id}')\n${show(rec)}`;
      if (rec.type === 'image') text += `\n\nstore.asset('${rec.props.assetId}')\n${show(store.asset(rec.props.assetId as string)!)}`;
      stage.info(text);
    }
  };
  stage.onDispose(editor.on('selection', onSelect));

  let auto = true;
  stage.toggle('auto-cycle', { checked: true, onChange: (on) => (auto = on) });
  stage.play(async () => {
    for (let i = 0; ; i = (i + 1) % SHAPES.length) {
      if (auto) editor.setSelection([SHAPES[i]!.id]);
      await stage.wait(stage.preview ? 1500 : 3200);
    }
  });

  return stage.dispose;
};

export default mount;
