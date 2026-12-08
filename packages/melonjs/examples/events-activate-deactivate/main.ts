// The engine calls these when a renderable enters or leaves the world; pair subscriptions there
import { Application, event, Sprite, Text, timer } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const live = { listeners: 0, ticks: 0 };

  class Pulse extends Sprite {
    private readonly tick = (): void => {
      live.ticks++;
      this.alpha = 0.5 + 0.5 * Math.sin(live.ticks * 0.1);
    };
    override onActivateEvent(): void {
      event.on(event.GAME_UPDATE, this.tick); // in the world: listen
      live.listeners++;
    }
    override onDeactivateEvent(): void {
      event.off(event.GAME_UPDATE, this.tick); // out of the world: stop, or it leaks
      live.listeners--;
    }
  }

  const info = new Text(240, 60, { font: 'Arial', size: 20, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(info, 5);
  timer.setInterval(() => info.setText(`live GAME_UPDATE listeners from Pulse: ${live.listeners}`), 100);

  let pulse: Pulse | null = null;
  const add = (): void => {
    if (pulse) return;
    pulse = new Pulse(240, 150, { image: discImage(40, '#4cc3ff') });
    app.world.addChild(pulse, 1);
  };
  const remove = (): void => {
    if (!pulse) return;
    app.world.removeChild(pulse);
    pulse = null;
  };
  add();
  button(stage.bar, 'addChild', add);
  button(stage.bar, 'removeChild', remove);
  if (stage.preview) timer.setInterval(() => (pulse ? remove() : add()), 1400);
  stage.caption('add and remove: the count goes 1, 0, 1, 0 and never grows');
});
