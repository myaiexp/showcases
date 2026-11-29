// Player methods: play(), pause(), seek() and seek({ keepPlaying }) from buttons, with a readout
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const player = await stage.play(composition, { paused: true });

  button(stage, 'play()', () => player.play());
  button(stage, 'pause()', () => player.pause());
  // seek() pauses at the new time, as setting currentTime does.
  button(stage, 'seek(2.5)', () => player.seek(2.5));
  // keepPlaying keeps a playing film playing from there; a paused one stays paused.
  button(stage, 'seek(4, { keepPlaying: true })', () => player.seek(4, { keepPlaying: true }));
  button(stage, 'currentTime = 1', () => {
    player.currentTime = 1;
  });

  const show = (): void =>
    stage.say(`currentTime ${player.currentTime.toFixed(2)} s · duration ${player.duration} s · paused ${player.paused}`);
  if (!stage.preview) {
    for (const type of ['ready', 'timeupdate', 'play', 'pause']) stage.listen(player, type, show);
  } else {
    // A card has no buttons: it steps through the same calls on a timer.
    const script: [string, () => void][] = [
      ['play()', () => player.play()],
      ['seek(2.5)', () => player.seek(2.5)],
      ['seek(4, { keepPlaying: true })', () => (player.play(), player.seek(4, { keepPlaying: true }))],
      ['pause()', () => player.pause()],
    ];
    let i = 0;
    stage.every(1500, () => {
      const [label, run] = script[i++ % script.length]!;
      run();
      stage.say(label);
    });
  }
  return stage.dispose;
};

export default mount;
