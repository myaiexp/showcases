// A camera dive through five nested levels; the grid re-spaces as it zooms
import { createQuickdraw, type GeoId, type ColorId, type ShapeRecord } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const KINDS: GeoId[] = ['rectangle', 'ellipse', 'hexagon', 'diamond', 'cloud'];
const COLORS: ColorId[] = ['blue', 'violet', 'green', 'orange', 'light-red'];
const NAMES = ['the city', 'a street', 'one house', 'a desk', 'a sticky note'];
const Z_MIN = 0.08;
const Z_MAX = 7.5;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the zoom slider, or scroll with ⌘/Ctrl on the board.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'lines',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;

  // Five levels, each a third the size of the one around it, all centred on the page origin.
  // Labels are text records whose `scale` grows with their level, so each reads at its own zoom.
  const records: ShapeRecord[] = [];
  KINDS.forEach((geo, k) => {
    const w = 1000 / 3 ** k;
    const h = w * 0.72;
    records.push({
      id: `shape:level-${k}`,
      typeName: 'shape',
      type: 'geo',
      x: -w / 2,
      y: -h / 2,
      rot: 0,
      z: k * 2 + 1,
      props: { geo, w, h, color: COLORS[k], size: k < 3 ? 'm' : 's', dash: 'draw', fill: 'semi', font: 'draw' },
    });
    records.push({
      id: `shape:label-${k}`,
      typeName: 'shape',
      type: 'text',
      x: -w / 2 + w * 0.06,
      y: -h / 2 + h * 0.06,
      rot: 0,
      z: k * 2 + 2,
      props: { text: NAMES[k], color: COLORS[k], size: 'm', font: 'draw', autosize: true, scale: w / 700 },
    });
  });
  editor.store.transact(() => records.forEach((r) => editor.store.put(r)), 'remote');

  // zoom 0..1 maps onto the editor's camera logarithmically; the camera keeps the origin centred.
  // The grid's spacing doubles and halves around its 40px step as z changes, fading in between.
  let zoom = 0;
  let auto = true;
  const show = (t: number) => {
    zoom = t;
    const z = Z_MIN * (Z_MAX / Z_MIN) ** t;
    const { w, h } = editor.viewSize();
    editor.setCamera({ z, x: w / 2 / z, y: h / 2 / z });
  };
  const level = (z: number) => NAMES[Math.min(4, Math.max(0, Math.floor(Math.log(z / Z_MIN) / Math.log(3) + 0.15)))];

  stage.onDispose(
    editor.on('camera', () => {
      const z = editor.camera.z;
      stage.say(`zoom ${(z * 100).toFixed(z < 1 ? 1 : 0)}% · ${level(z)}`);
      if (auto) slider?.set(zoom);
    }),
  );

  const slider = stage.slider('zoom', {
    min: 0,
    max: 1,
    step: 0.001,
    value: 0,
    format: () => `${(editor.camera.z * 100).toFixed(0)}%`,
    onInput: (v) => {
      takeOver();
      show(v);
    },
  });
  const autoToggle = stage.toggle('auto dive', { checked: true, onChange: (on) => (auto = on) });

  // Any hand on the board (wheel, pinch, drag) takes the camera over from the dive.
  const takeOver = () => {
    auto = false;
    autoToggle?.set(false);
  };
  editor.container.addEventListener('wheel', takeOver, { signal: stage.signal });
  editor.container.addEventListener('pointerdown', takeOver, { signal: stage.signal });

  show(0);
  // A slow dive in and back out, eased at both ends: 7 s each way.
  let t = 0;
  stage.frame((_now, dt) => {
    if (!auto) return;
    t = (t + dt / 14) % 1;
    const tri = t < 0.5 ? t * 2 : 2 - t * 2;
    show(tri * tri * (3 - 2 * tri));
  });

  return stage.dispose;
};

export default mount;
