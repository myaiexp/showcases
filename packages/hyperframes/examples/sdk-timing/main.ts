// SDK timing: setTiming moves a clip's window; the badge appears and leaves when you say
import { openComposition } from '@hyperframes/sdk';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const comp = await openComposition(composition);
  stage.onDispose(() => comp.dispose());
  let start = 0.8;
  let duration = 1.5;

  const apply = async (): Promise<void> => {
    // setTiming writes data-start and data-duration on the clip.
    comp.setTiming('hf-badge', { start, duration });
    await stage.play(comp.serialize());
    stage.say(`badge clip: ${start.toFixed(1)} s → ${(start + duration).toFixed(1)} s`);
  };
  await apply();

  slider(stage, 'start', 0, 3.5, 0.1, start, (v) => ((start = v), void apply()), (v) => `${v.toFixed(1)} s`);
  slider(stage, 'duration', 0.3, 4, 0.1, duration, (v) => ((duration = v), void apply()), (v) => `${v.toFixed(1)} s`);
  if (stage.preview) {
    const starts = [0.2, 1.4, 2.6];
    let i = 0;
    stage.every(4000, () => ((start = starts[++i % starts.length]!), void apply()));
  }
  return stage.dispose;
};

export default mount;
