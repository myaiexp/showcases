// Camera objects: createCamera() makes a mutable camera; setPosition, lookAt, move and copy edit it
import { textmode, type TextmodeCamera } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Two camera objects, one a copy() of the other and then moved; the button switches between them.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let main: TextmodeCamera | undefined;
  let side: TextmodeCamera | undefined;
  let useSide = false;
  const toggle = (): void => {
    useSide = !useSide;
    stage.say(useSide ? 'side camera (a moved copy)' : 'main camera');
  };

  t.setup(() => {
    const d = t.grid!.rows * 1.5;
    main = t.createCamera();
    main.setPosition(0, -d * 0.2, d);
    main.lookAt(0, 0, 0);
    // copy() makes an independent camera; move() shifts both eye and target.
    side = main.copy();
    side.move(d * 0.9, -d * 0.4, -d * 0.3);
    side.lookAt(0, 0, 0);
  });
  stage.button('Switch camera', { onClick: toggle });
  if (stage.preview) stage.every(2000, toggle);

  t.draw(() => {
    t.background(6, 8, 20);
    const cam = useSide ? side : main;
    if (!cam) return;
    t.setCamera(cam);
    const u = t.grid!.rows * 0.28;
    t.ambientLight(60);
    t.pointLight(255, 235, 210, -u * 3, -u * 3, u * 4);
    t.rotateY(t.frameCount * 0.6);
    t.char('#');
    t.charColor(255);
    t.cellColor(20, 30, 70);
    t.torus(u * 1.2, u * 0.45);
    t.char('o');
    t.sphere(u * 0.6);
  });

  return stage.dispose;
};

export default mount;
