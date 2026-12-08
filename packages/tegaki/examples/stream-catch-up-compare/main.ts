// catchUp 0 against catchUp 1: both get the same stream, only the second speeds up to close the gap
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const REPLY = 'The first pen keeps its own pace and falls further behind, while the second pen hurries after the stream and stays close to it.';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '19px' : '36px';

  const make = (catchUp: number): TegakiEngine => {
    const container = stage.pane({ label: `catchUp: ${catchUp}`, align: 'start' });
    container.style.fontSize = fontSize;
    return stage.own(
      new TegakiEngine(container, { text: '', font: caveat, time: { mode: 'uncontrolled', speed: 1.5, catchUp } }),
    );
  };
  const slow = make(0);
  const quick = make(1);

  const behind = (e: TegakiEngine): string => Math.max(0, e.duration - e.currentTime).toFixed(1);
  stage.every(200, () => {
    stage.info(`seconds behind the stream: catchUp 0 -> ${behind(slow)}s, catchUp 1 -> ${behind(quick)}s`);
    if (stage.preview) stage.say(`behind: catchUp 0 ${behind(slow)}s, catchUp 1 ${behind(quick)}s`);
  });

  const words = REPLY.split(' ');
  stage.play(async () => {
    for (;;) {
      for (const e of [slow, quick]) {
        e.update({ text: '' });
        e.restart();
      }
      for (let i = 0; i < words.length; i += 3) {
        const text = words.slice(0, i + 3).join(' ');
        slow.update({ text });
        quick.update({ text });
        await stage.wait(550);
      }
      await stage.wait(9000);
    }
  });
  return stage.dispose;
};

export default mount;
