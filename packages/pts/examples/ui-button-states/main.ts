// Three UIButtons (rectangle, circle, polygon) tracked by the space: hover and click states drive their colour
import { Circle, CanvasSpace, Geom, Num, Polygon, Rectangle, UIButton, UIShape, type Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The scripted pointer hovers and taps each button. Hover and clicks are states on the UIButton itself.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const ghost = createGhost(stage, space);

  let buttons: UIButton[] = [];
  const flash = new Map<UIButton, number>();
  let log = 'no clicks yet';

  space.add({
    start: () => {
      const y = space.height / 2;
      const s = Math.min(space.width / 5, space.height / 3);
      buttons = [
        new UIButton(Rectangle.fromCenter([space.width * 0.2, y], [s * 1.5, s]), UIShape.rectangle),
        new UIButton(Circle.fromCenter([space.width * 0.5, y], s * 0.6), UIShape.circle),
        new UIButton(Polygon.fromCenter([space.width * 0.8, y], s * 0.62, 6), UIShape.polygon),
      ];
      buttons.forEach((b) => {
        b.onClick((target) => {
          flash.set(b, 1);
          log = `${target.shape} button clicked: clicks = ${target.state('clicks')}`;
        });
        b.onHover(() => (log = `${b.shape} entered: hover = ${b.state('hover')}`), () => (log = `${b.shape} left: hover = ${b.state('hover')}`));
      });
      space.track(buttons); // from now on every pointer action the space receives is forwarded to the buttons
    },
    animate: () => {
      buttons.forEach((b, i) => {
        const hover = b.state('hover') as boolean;
        const f = flash.get(b) ?? 0;
        flash.set(b, Math.max(0, f - 0.04));
        const hue = 200 + i * 60;
        form.fill(`hsl(${hue}, ${hover ? 80 : 45}%, ${hover ? 58 : 38}%)`).stroke(f > 0.05 ? '#fff' : `hsl(${hue}, 70%, 75%)`, 2 + f * 5);
        if (b.shape === UIShape.rectangle) form.rect(b.group);
        else if (b.shape === UIShape.circle) form.circle(b.group);
        else form.polygon(b.group);
        const c: Pt = b.shape === UIShape.circle ? b.group[0]! : Geom.centroid(b.group);
        form.font(stage.preview ? 14 : 20).fillOnly('#fff').alignText('center', 'middle').text(c, String(b.state('clicks')));
      });
      form.alignText('left', 'alphabetic');
      stage.info(log);
    },
  });

  space.bindMouse().bindTouch().play();
  stage.play(async () => {
    await stage.wait(700);
    while (!stage.disposed) {
      for (const b of buttons) {
        const c = b.shape === UIShape.circle ? b.group[0]! : Geom.centroid(b.group);
        await ghost.hover(c.x - 30, c.y - 40, 500);
        await ghost.tap(c.x + Num.random() * 10, c.y);
        await stage.wait(250);
        if (Num.random() < 0.5) await ghost.tap(c.x, c.y);
      }
      await stage.wait(500);
    }
  });
  stage.say(stage.preview ? 'UIButton, space.track' : 'new UIButton(group, UIShape.circle) → onClick, onHover → space.track(buttons)');
  return stage.dispose;
};

export default mount;
