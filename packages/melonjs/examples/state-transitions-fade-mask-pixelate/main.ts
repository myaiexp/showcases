// state.transition(effect, color, duration) applies to every later state.change
import { Application, Ellipse, Sprite, Stage, state, Text, timer } from 'melonjs';
import { blockImage } from '../../shared/art-hero.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const EFFECTS = ['fade', 'mask', 'pixelate'] as const;
type Effect = (typeof EFFECTS)[number];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();

  const screen = (name: string, color: string, tile: string): Stage =>
    new (class extends Stage {
      override onResetEvent(game: Application): void {
        game.renderer.backgroundColor.parseCSS(color);
        game.world.addChild(new Text(240, 135, { font: 'Arial', size: 54, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: name }), 2);
        for (let i = 0; i < 6; i++) game.world.addChild(new Sprite(40 + i * 80, 220, { image: blockImage(60, 40, tile) }), 1);
      }
    })();
  state.set(state.MENU, screen('SCREEN A', '#26324a', '#4cc3ff'));
  state.set(state.PLAY, screen('SCREEN B', '#3a2a4a', '#ff6b6b'));

  const choose = (effect: Effect): void => {
    // The cover colour and the time of each half. A mask needs its shape as the 4th argument.
    if (effect === 'mask') state.transition('mask', '#000000', 600, new Ellipse(0, 0, 1, 1));
    else state.transition(effect, '#000000', 600);
  };
  choose('fade');
  state.change(state.MENU, true);

  let next = 0;
  select(stage.bar, 'transition', EFFECTS, 'fade', choose);
  timer.setInterval(() => {
    if (stage.preview) choose(EFFECTS[++next % EFFECTS.length] ?? 'fade');
    state.change(state.isCurrent(state.MENU) ? state.PLAY : state.MENU);
  }, 2400);
  stage.caption('every 2.4 s: state.change under the chosen transition');
});
