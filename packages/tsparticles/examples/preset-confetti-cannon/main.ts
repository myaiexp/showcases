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
  stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  // The cannon is aimed by a drag: press, pull back (down), release, and it fires the opposite way, like a slingshot.
  // Cards have no pointer: the ghost presses, pulls back and releases.
  let shot = 0;
  stage.demo(1800, () => {
    const x = stage.width * (0.3 + (shot++ % 3) * 0.2);
    void stage.ghost.drag({ x, y: stage.height * 0.55 }, { x: x - 40, y: stage.height * 0.98 }, 300);
  });
  stage.say("preset: 'confettiCannon'");
  return stage.dispose;
};

export default mount;
