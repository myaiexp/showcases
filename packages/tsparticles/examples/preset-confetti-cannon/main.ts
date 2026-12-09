// preset 'confettiCannon' loaded by name with the scene's own element
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag back and release: the cannon fires the other way.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
  // Look the preset up by name. Everything else in the preset's options still applies.
  preset: 'confettiCannon',
  interactivity: { detectsOn: 'canvas' }, // the presets listen on the window by default
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  // The cannon is aimed by a drag: press, pull back (down), release, and it fires the opposite way, like a slingshot.
  // Cards have no pointer, so the example sends the three pointer events itself.
  const send = (type: string, x: number, y: number): void => {
    const canvas = stage.root.querySelector('canvas');
    const r = stage.root.getBoundingClientRect();
    canvas?.dispatchEvent(
      new PointerEvent(type, { clientX: r.left + x, clientY: r.top + y, view: window, pointerType: 'mouse', isPrimary: true, buttons: type === 'pointerup' ? 0 : 1 }),
    );
  };
  let shot = 0;
  stage.demo(2200, () => {
    const x = 70 + (shot++ % 3) * 70;
    stage.play(async () => {
      stage.ghost.move(x, 150);
      send('pointerdown', x, 150);
      await stage.wait(120);
      stage.ghost.move(x - 30, 195);
      send('pointermove', x - 30, 195);
      await stage.wait(120);
      send('pointerup', x - 30, 195);
      stage.ghost.leave();
    });
  });
  void container;
  stage.say('preset: \'confettiCannon\'');
  return stage.dispose;
};

export default mount;
