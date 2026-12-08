// A stylus arms penMode: lone fingers stop drawing
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Scripted: a touch draws, a pen stroke arms pen mode, a lone touch is then ignored, two touches still zoom. Replay runs it again.',
  });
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
  const host = editor.container;
  const hand = createGhost(stage, editor);
  const home = () => cameraFor(editor, { x: 0, y: 0, w: 560, h: 330 });
  editor.setCamera(home());
  editor.setTool('draw');

  const show = () =>
    stage.info(
      `editor.penMode = ${editor.penMode}\nstore.size = ${store.size}   camera.z = ${editor.camera.z.toFixed(2)}`,
    );
  stage.onDispose(editor.on('penmode', show));
  stage.onDispose(editor.on('camera', show));
  stage.onDispose(store.listen(show));
  show();

  // Two scripted fingers. The ghost has one pointer, so this sends the touch events itself;
  // they go through the editor's handlers like a real pinch would.
  const dots = [0, 1].map(() => {
    const d = document.createElement('div');
    d.style.cssText = `position:absolute;left:0;top:0;z-index:36;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;
      background:rgba(120,200,255,0.55);border:2px solid #7cc8ff;pointer-events:none;display:none`;
    host.append(d);
    stage.onDispose(() => d.remove());
    return d;
  });
  let nextId = 7000;
  const touch = (type: 'pointerdown' | 'pointermove' | 'pointerup', id: number, sx: number, sy: number, primary: boolean) => {
    const r = host.getBoundingClientRect();
    const ev = new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: id,
      pointerType: 'touch',
      isPrimary: primary,
      clientX: r.left + sx,
      clientY: r.top + sy,
      button: type === 'pointermove' ? -1 : 0,
      buttons: type === 'pointerup' ? 0 : 1,
      pressure: type === 'pointerup' ? 0 : 0.5,
    });
    if (type === 'pointerdown') {
      host.focus = () => {}; // a scripted press must not take focus from the page
      editor.canvas.dispatchEvent(ev);
      delete (host as { focus?: unknown }).focus;
    } else editor.canvas.dispatchEvent(ev);
  };
  const pinch = async (spread: number) => {
    const { w, h } = editor.viewSize();
    const cx = w / 2;
    const cy = h / 2;
    const ids = [nextId++, nextId++] as const;
    const at = (k: number, t: number): [number, number] => [cx + (k ? 1 : -1) * (40 + spread * t), cy];
    const put = (t: number) =>
      dots.forEach((d, k) => {
        const [x, y] = at(k, t);
        d.style.display = 'block';
        d.style.transform = `translate(${x}px, ${y}px)`;
      });
    put(0);
    touch('pointerdown', ids[0], ...at(0, 0), true);
    touch('pointerdown', ids[1], ...at(1, 0), false);
    for (let i = 1; i <= 30; i++) {
      await stage.wait(16);
      put(i / 30);
      touch('pointermove', ids[0], ...at(0, i / 30), true);
      touch('pointermove', ids[1], ...at(1, i / 30), false);
    }
    touch('pointerup', ids[0], ...at(0, 1), true);
    touch('pointerup', ids[1], ...at(1, 1), false);
    for (const d of dots) d.style.display = 'none';
  };

  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      store.loadSnapshot({ document: { store: {} } }, 'remote');
      editor.setCamera(home());
      editor.setTool('draw');
      editor.setSelection([]);
      editor.setStyle('color', 'light-blue');
      stage.say(`no stylus yet: a touch draws. penMode is ${editor.penMode}`);
      await hand.drag(wave(220, 18, 2).map(([x, y]) => [x + 30, y + 70] as const), { ms: 800, pointerType: 'touch' });
      await stage.wait(500);
      stage.say('a pen stroke: penMode switches on by itself');
      editor.setStyle('color', 'orange');
      await hand.drag(loops(260, 32).map(([x, y]) => [x + 260, y + 90] as const), {
        ms: 1300,
        pointerType: 'pen',
        pressure: (t) => 0.2 + 0.7 * Math.sin(t * Math.PI),
      });
      if (!editor.penMode) {
        // The stylus arms pen mode only once per board; after setPenMode(false) it stays off until asked.
        editor.setPenMode(true);
        stage.say('setPenMode(true): a stylus only auto-arms once');
      }
      await stage.wait(700);
      const before = store.size;
      stage.say('now a finger drags across the board...');
      await hand.drag([[60, 190], [220, 250], [380, 200], [520, 270]], { ms: 1000, pointerType: 'touch' });
      stage.say(`...and nothing is drawn: ${before} records before, ${store.size} after`);
      hand.hide();
      await stage.wait(1700);
      stage.say('two fingers still steer the camera');
      await pinch(70);
      await stage.wait(1300);
      editor.setPenMode(false);
      stage.say('setPenMode(false): fingers draw again');
      editor.setCamera(home());
      editor.setStyle('color', 'light-green');
      await stage.wait(700);
      await hand.drag(lastPath(), { ms: 800, pointerType: 'touch' });
      hand.hide();
      await stage.wait(1500);
    } finally {
      running = false;
    }
  };
  const lastPath = () => wave(260, 14, 3).map(([x, y]) => [x + 150, y + 270] as const);

  stage.button('Replay', { onClick: () => stage.play(run) });
  stage.play(async () => {
    do await run();
    while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
