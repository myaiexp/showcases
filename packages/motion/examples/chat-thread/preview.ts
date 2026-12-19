// The card's script: one timer plays the conversation through the piece's own actions (no pointer, no controls)
import type { Live } from '../../shared/live.ts';
import type { Chat } from './chat.ts';
import type { Composer } from './composer.ts';
import type { Reactions } from './reactions.ts';
import { TURNS } from './script.ts';
import type { Thread } from './thread.ts';

interface Actions {
  live: Live;
  chat: Chat;
  composer: Composer;
  thread: Thread;
  reactions: Reactions;
}

const STEPS = 16;

/** Runs a step every 1.2 s; returns a cancel for `live.onDispose`. */
export function runPreview({ live, chat, composer, thread, reactions }: Actions): () => void {
  let n = 0;
  const step = (): void => {
    const turn = TURNS[Math.floor(n / STEPS) % TURNS.length]!;
    const k = n++ % STEPS;
    const friend = thread.last(false);
    // The friend's replies take about 2.5 s from the send (typing, then the text), so each action waits for the one before.
    switch (k) {
      case 0:
        composer.draft(turn.a.slice(0, Math.ceil(turn.a.length * 0.5)));
        break;
      case 1:
        composer.draft(turn.a);
        break;
      case 2:
        chat.sendText(turn.a, false);
        chat.receive(turn.ra);
        break;
      case 5:
        if (friend) reactions.open(friend.id);
        break;
      case 6:
        if (reactions.isOpen()) reactions.pick(turn.emoji);
        break;
      case 7: {
        const q = friend && chat.quoteOf(friend.id);
        if (q) composer.setQuote(q);
        break;
      }
      case 8:
        composer.draft(turn.b.slice(0, Math.ceil(turn.b.length * 0.6)));
        break;
      case 9:
        composer.draft(turn.b);
        break;
      case 10:
        chat.sendText(turn.b, false);
        chat.receive(turn.rb);
        break;
      case 13:
        chat.sendVoice(turn.voice, false);
        chat.receive(turn.rv);
        break;
    }
  };
  step();
  return live.every(1.2, step);
}
