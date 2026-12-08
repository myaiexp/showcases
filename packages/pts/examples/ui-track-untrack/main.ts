// space.track and space.untrack switch a UIButton on and off: untracked buttons stop hearing the pointer
import { CanvasSpace, Geom, Rectangle, UIButton, UIShape } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The ghost keeps tapping all three buttons. Only the tracked ones count clicks and light up; switch them from the checkboxes.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1018', retina: true }));
  const form = space.getForm();
  const ghost = createGhost(stage, space);

  let buttons: UIButton[] = [];
  const tracked = [true, true, false];

  const apply = (i: number): void => {
    const b = buttons[i];
    if (!b) return;
    if (tracked[i]) space.track(b);
    else space.untrack(b);
  };

  space.add({
    start: () => {
      const s = Math.min(space.width / 4, space.height / 2);
      buttons = [0, 1, 2].map((i) => new UIButton(Rectangle.fromCenter([space.width * (0.2 + i * 0.3), space.height * 0.5], [s * 0.95, s]), UIShape.rectangle));
      tracked.forEach((_, i) => apply(i));
    },
    animate: () => {
      buttons.forEach((b, i) => {
        const hot = b.state('hover') as boolean;
        form.fill(tracked[i] ? (hot ? '#4cc9f0' : '#2b6f8a') : '#2a2d3a').stroke(tracked[i] ? '#9be7ff' : '#555a70', 2).rect(b.group);
        form.font(stage.preview ? 16 : 24).fillOnly(tracked[i] ? '#fff' : '#666b82').alignText('center', 'middle').text(Geom.centroid(b.group), String(b.state('clicks')));
        form.font(stage.preview ? 10 : 12).fillOnly('#9fb0d8').text([b.group[0]!.x + b.group[1]!.x - b.group[0]!.x - 30, b.group[1]!.y + 16], tracked[i] ? 'tracked' : 'untracked');
      });
      form.alignText('left', 'alphabetic');
      stage.info(buttons.map((b, i) => `button ${i}: ${tracked[i] ? 'tracked' : 'untracked'}  clicks ${b.state('clicks')}`).join('\n'));
    },
  });

  space.bindMouse().bindTouch().play();
  tracked.forEach((_, i) => stage.toggle(`Track button ${i}`, { checked: tracked[i]!, onChange: (v) => ((tracked[i] = v), apply(i)) }));
  stage.play(async () => {
    await stage.wait(800);
    let n = 0;
    while (!stage.disposed) {
      const b = buttons[n % 3]!;
      const c = Geom.centroid(b.group);
      await ghost.tap(c.x, c.y);
      await stage.wait(300);
      // the card flips which button listens, so all three get a turn at being ignored
      if (stage.preview && ++n % 3 === 0) {
        tracked.forEach((_, i) => {
          tracked[i] = i !== (n / 3) % 3; // one button at a time is left out
          apply(i);
        });
      } else if (!stage.preview) n++;
    }
  });
  stage.say(stage.preview ? 'space.track / untrack' : 'space.track(button) · space.untrack(button)');
  return stage.dispose;
};

export default mount;
