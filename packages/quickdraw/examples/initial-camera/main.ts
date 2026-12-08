// The camera option: three boards, one store, three starting views
import { Store, createQuickdraw, type Camera } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { sampleBoard, trail, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'One document, three starting cameras. Draw on any board and the others show it too.',
  });
  const store = new Store();
  for (const rec of sampleBoard()) store.put(rec, 'remote');

  // The camera is { x, y, z }: a page point p lands on screen at (p + {x, y}) × z.
  // To centre page point (cx, cy) in a w × h board: x = w / 2 / z - cx, y = h / 2 / z - cy.
  const centred = (container: HTMLElement, cx: number, cy: number, z: number): Camera => ({
    z,
    x: container.clientWidth / 2 / z - cx,
    y: container.clientHeight / 2 / z - cy,
  });
  const fitZ = (c: HTMLElement) => Math.min(c.clientWidth / 700, c.clientHeight / 420);

  const views: { label: string; camera: (c: HTMLElement) => Camera }[] = [
    { label: 'x 0 y 0 z 1', camera: () => ({ x: 0, y: 0, z: 1 }) },
    { label: 'whole board', camera: (c) => centred(c, 320, 190, fitZ(c)) },
    { label: 'zoomed in', camera: (c) => centred(c, 320, 110, stage.preview ? 0.5 : 1.8) },
  ];
  const boards = views.map((v) => {
    const container = stage.pane({ label: v.label });
    const camera = v.camera(container);
    return stage.own(
      createQuickdraw({
        container,
        store, // all three render this one document
        camera, // where this board opens
        theme: 'dark',
        grid: 'dots',
        hideUi: true, // three toolbars would crowd the panes
        watermark: false,
      }),
    );
  });
  stage.info(
    boards.map((b, i) => `camera: ${JSON.stringify(Object.fromEntries(Object.entries(b.editor.camera).map(([k, n]) => [k, Math.round(n * 100) / 100])))}   // ${views[i]!.label}`).join('\n'),
  );

  // Someone is always writing: a stroke grows into the gap under the title, in all three views.
  const inkId = 'shape:initial-camera-ink';
  const points = wave(600, 9, 7, 140);
  let n = 0;
  const stop = stage.every(stage.preview ? 40 : 60, () => {
    if (!stage.preview && n > points.length) return stop(); // the full view writes it once
    n = (n + 1) % (points.length + 40);
    if (n === 0) store.remove([inkId], 'remote');
    else if (n <= points.length) {
      const rec = {
        id: inkId,
        typeName: 'shape' as const,
        type: 'draw' as const,
        x: 20,
        y: 75,
        rot: 0,
        z: 100,
        props: { pts: trail(points.slice(0, n)), color: 'orange', size: 'm', dash: 'draw', done: n === points.length },
      };
      store.put(rec, 'remote');
    }
  });
  stage.say('three boards, one store, three camera options');

  return stage.dispose;
};

export default mount;
