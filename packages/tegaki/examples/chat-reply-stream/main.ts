// A chat reply written by hand as its tokens stream in, the pen catching up with the stream
import { seededRandom, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const EXCHANGES = [
  { ask: 'Can you write it by hand?', reply: 'Of course! Every word you see here is written stroke by stroke, as the tokens arrive.' },
  { ask: 'What if you type faster than you write?', reply: 'Then catchUp speeds the pen up until it is close behind the stream again.' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Tokens arrive every 40–200 ms; the pen writes at speed 3 and catches up when it falls behind.' });
  const chat = stage.pane({ align: 'start' });
  chat.classList.add('chat');
  chat.style.fontSize = stage.preview ? '13px' : '17px';

  const question = document.createElement('div');
  question.className = 'bubble ask';
  const answer = document.createElement('div');
  answer.className = 'bubble reply';
  answer.style.fontSize = stage.preview ? '24px' : '36px';
  chat.append(question, answer);

  let caughtUp: () => void = () => {};
  // Uncontrolled time follows the growing text: whatever is new gets written.
  const engine = stage.own(
    new TegakiEngine(answer, {
      text: '',
      font: caveat,
      time: { mode: 'uncontrolled', speed: 3, catchUp: 0.8 },
      onComplete: () => caughtUp(),
    }),
  );

  stage.play(async () => {
    for (let round = 0; ; round++) {
      const { ask, reply } = EXCHANGES[round % EXCHANGES.length]!;
      question.textContent = ask;
      engine.update({ text: '' });
      engine.restart();
      await stage.wait(700);

      // The stream: one token at a time, at an uneven pace.
      const rand = seededRandom(round, 'tokens');
      let text = '';
      for (const token of reply.match(/\S+\s*/g)!) {
        text += token;
        engine.update({ text });
        stage.say(`streamed ${text.length}/${reply.length} chars · written ${engine.currentTime.toFixed(1)}/${engine.duration.toFixed(1)} s`);
        await stage.wait(40 + rand() * 160);
      }
      if (!engine.isComplete) await new Promise<void>((resolve) => (caughtUp = resolve));
      stage.say('stream finished; the pen has caught up');
      await stage.wait(2600);
    }
  });

  return stage.dispose;
};

export default mount;
