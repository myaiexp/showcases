// Num.average finds the middle of a moving cloud; a chain of Num.lerp followers chases it
import { CanvasSpace, Color, Num, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The white dot is the Num.average of the orange dots. The follower chain chases the pointer: each moves a fraction of the way to the one before it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  const followers = Array.from({ length: stage.preview ? 10 : 18 }, () => new Pt(-100, -100));
  let ease = 0.18;

  space.add((time) => {
    const t = time / 1000;
    const s = Math.min(space.width, space.height);
    const cloud = Array.from({ length: 7 }, (_, i) => {
      const a = t * (0.4 + i * 0.13) + i * 1.7;
      return new Pt(space.center.x + Math.cos(a) * s * 0.4 * Math.sin(t * 0.3 + i), space.center.y + Math.sin(a * 1.2) * s * 0.3);
    });
    const mean = Num.average(cloud); // a Pt: the average of every dimension

    // Num.lerp moves one number a fraction of the way to another: a follower chain, head first.
    let target: Pt = space.pointer;
    followers.forEach((f, i) => {
      f.x = Num.lerp(f.x, target.x, ease);
      f.y = Num.lerp(f.y, target.y, ease);
      target = f;
      form.fillOnly(Color.oklch(0.8 - i * 0.02, 0.15, 200 + i * 8).toMode('rgb', true).hex).point(f, 10 - i * 0.35, 'circle');
    });
    cloud.forEach((p) => form.strokeOnly('rgba(255,255,255,0.12)', 1).line([p, mean]));
    form.fillOnly('#ffb347').points(cloud, 5, 'circle');
    form.fillOnly('#fff').point(mean, 6, 'circle');
    stage.info(`Num.average(cloud) = [${mean[0]!.toFixed(1)}, ${mean[1]!.toFixed(1)}]   Num.sum(cloud) = [${Num.sum(cloud)[0]!.toFixed(0)}, ${Num.sum(cloud)[1]!.toFixed(0)}]`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.3 });
  stage.slider('Ease', { min: 0.02, max: 0.6, step: 0.02, value: ease, onInput: (v) => (ease = v) });
  stage.say(stage.preview ? 'Num.average, Num.lerp' : 'Num.average(points) · Num.lerp(follower, target, ease)');
  return stage.dispose;
};

export default mount;
