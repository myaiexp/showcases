// The conversation's actions: send text or a voice note, the friend's reply, switching conversations
import type { Composer } from './composer.ts';
import type { Ctx } from './ctx.ts';
import type { Header, List } from './convos.ts';
import { overflow, pickReply, typingSeconds, type Convo, type Msg, type Quote } from './logic.ts';
import { rowEl } from './bubble.ts';
import { REPLIES, START_MIN } from './script.ts';
import type { Thread } from './thread.ts';

export interface Chat {
  active(): Convo;
  open(c: Convo): void;
  /** Sends what is in the composer's input; `auto` lets the friend answer by herself. */
  sendText(text: string, auto?: boolean): void;
  sendVoice(seconds: number, auto?: boolean): void;
  /** The friend types for a moment, then `text` arrives. */
  receive(text: string, convo?: Convo): void;
  quoteOf(id: number): Quote | undefined;
}

interface Parts {
  ctx: Ctx;
  thread: Thread;
  composer: Composer;
  list: List;
  header: Header;
  convos: Convo[];
}

export function createChat({ ctx, thread, composer, list, header, convos }: Parts): Chat {
  const { live } = ctx;
  let active = convos[0]!;
  let nextId = 1000;
  let clock = START_MIN;
  const tick = (): number => clock++;

  const post = (convo: Convo, msg: Msg, opts?: { ghost?: HTMLElement; during?: () => void }): void => {
    convo.msgs.push(msg);
    convo.msgs.splice(0, overflow(convo.msgs.length));
    if (convo === active) thread.add(msg, opts);
    else if (!msg.mine) convo.unread++;
    list.update(convo);
  };

  const receive = (text: string, convo = active): void => {
    live.after(0.9, () => {
      convo.typing = true;
      if (convo === active) {
        thread.setTyping(true);
        header.status('typing…');
      }
    });
    live.after(0.9 + typingSeconds(text), () => {
      convo.typing = false;
      if (convo === active) header.status(convo.status);
      post(convo, { id: nextId++, mine: false, kind: 'text', text, at: tick() });
    });
  };

  // The ghost is a copy of the message sitting over the composer; it shares the bubble's layout id and flies to it.
  const fly = (msg: Msg): void => {
    const ghost = rowEl(msg, 'You');
    ghost.classList.add('ct-ghost');
    ghost.setAttribute('data-layout-id', `m-${msg.id}`);
    composer.ghosts.append(ghost);
    composer.clear();
    post(active, msg, { ghost, during: composer.dropQuote });
  };

  return {
    active: () => active,
    open(c) {
      if (c === active) return;
      active = c;
      c.unread = 0;
      thread.load(c);
      header.show(c);
      list.select(c);
      composer.setQuote();
    },
    sendText(text, auto = true) {
      const msg: Msg = { id: nextId++, mine: true, kind: 'text', text, at: tick(), quote: composer.quote() };
      fly(msg);
      if (auto) receive(pickReply(REPLIES, msg, active.replies++));
    },
    sendVoice(seconds, auto = true) {
      const id = nextId++;
      const msg: Msg = { id, mine: true, kind: 'voice', text: '', at: tick(), seconds: Math.max(1, Math.round(seconds)), seed: id, quote: composer.quote() };
      fly(msg);
      // The note plays back once it has landed.
      live.after(0.6, () => thread.rec(id)?.play());
      if (auto) receive(pickReply(REPLIES, msg, active.replies++));
    },
    receive,
    quoteOf(id) {
      const m = active.msgs.find((x) => x.id === id);
      return m && { who: m.mine ? 'You' : active.name, text: m.kind === 'voice' ? 'Voice note' : m.text };
    },
  };
}
