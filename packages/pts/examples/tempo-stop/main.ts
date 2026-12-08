// Two ways to stop a Tempo animation: return true from the callback, or call tempo.stop( name )
import { CanvasSpace, Pt, Tempo } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Walker A stops itself by returning true after 5 beats. Walker B is stopped from outside by name.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const tempo = new Tempo(90);
  space.add(tempo);
  let a = 0;
  let b = 0;
  let aState = 'walking';
  let bState = 'walking';

  const start = (): void => {
    a = 0;
    b = 0;
    aState = 'walking';
    bState = 'walking';
    // registering a name again starts it fresh
    tempo.every(1).progress((count, t) => {
      a = (count + t) / 8;
      if (count >= 5) {
        aState = 'stopped itself (returned true)';
        return true; // true removes this callback
      }
    }, 0, 'walkerA');
    tempo.every(1).progress((count, t) => void (b = ((count + t) / 8) % 1), 0, 'walkerB');
  };
  const stopB = (): void => {
    tempo.stop('walkerB');
    bState = "stopped by tempo.stop( 'walkerB' )";
  };
  start();

  space.add(() => {
    const x0 = 24;
    const span = space.width - 48;
    [{ v: a, y: 0.32, label: 'A', color: '#4dabff' }, { v: b, y: 0.68, label: 'B', color: '#ff8f5a' }].forEach((w) => {
      const y = space.height * w.y;
      form.strokeOnly('rgba(255,255,255,0.15)', 1).line([new Pt(x0, y), new Pt(x0 + span, y)]);
      form.fillOnly(w.color).point(new Pt(x0 + w.v * span, y), 12, 'circle');
      form.fillOnly('#0e1220').font(12).alignText('center', 'middle').text(new Pt(x0 + w.v * span, y), w.label);
    });
    stage.info(`A: ${aState}\nB: ${bState}`);
  });

  space.play();
  stage.button('stop B', { onClick: stopB });
  stage.button('restart', { onClick: start });
  // cards have no buttons: stop B after a few beats, restart now and then
  if (stage.preview) {
    stage.every(7500, () => {
      start();
      stage.after(3100, stopB);
    });
    stage.after(3100, stopB);
  }
  stage.say('callback returns true, or tempo.stop( name )');
  return stage.dispose;
};

export default mount;
