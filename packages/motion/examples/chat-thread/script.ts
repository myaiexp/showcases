// The invented people, their opening messages, the friend's reply pools and the card's scripted conversation
import type { Convo, Msg, ReplyKind } from './logic.ts';

/** Starting minute of the piece's own clock (9:41). */
export const START_MIN = 9 * 60 + 41;

type Seed = [mine: boolean, text: string];

const OPENERS: Record<string, Seed[]> = {
  ilse: [
    [false, 'Did you check the forecast for Saturday?'],
    [true, 'Dry until three, then a bit of drizzle'],
    [false, 'Perfect for the ridge trail'],
    [true, 'I will bring the thermos'],
  ],
  tobi: [
    [false, 'The new route is up on the map'],
    [true, 'Saw it, the climb looks brutal'],
  ],
  wren: [[false, 'Left the keys with Mina, ok?']],
  mina: [
    [true, 'Are you still at the studio?'],
    [false, 'Till six, come by if you like'],
  ],
  harbor: [[false, 'Ferry leaves at 9:10 sharp']],
};

const PEOPLE: Array<{ id: string; name: string; seed: number; status: string }> = [
  { id: 'ilse', name: 'Ilse Marek', seed: 11, status: 'online' },
  { id: 'tobi', name: 'Tobi Arden', seed: 23, status: 'last seen 9:20' },
  { id: 'wren', name: 'Wren Okoye', seed: 37, status: 'online' },
  { id: 'mina', name: 'Mina Calloway', seed: 52, status: 'last seen yesterday' },
  { id: 'harbor', name: 'Harbor crew', seed: 68, status: '5 members' },
];

/** Fresh conversations, each with its opening messages a minute apart ending a few minutes before the clock starts. */
export function makeConvos(firstId = 1): Convo[] {
  let id = firstId;
  return PEOPLE.map((p, k) => {
    const seeds = OPENERS[p.id]!;
    const msgs: Msg[] = seeds.map(([mine, text], i) => ({
      id: id++,
      mine,
      kind: 'text',
      text,
      at: START_MIN - (seeds.length - i) * 2 - k * 7,
    }));
    return { ...p, msgs, unread: 0, typing: false, replies: 0 };
  });
}

export const REPLIES: Record<ReplyKind, readonly string[]> = {
  question: ['Good question, give me a minute to check', 'I think so, let me double check', 'Probably! I will find out and tell you', 'Not sure yet, I will ask around'],
  thanks: ['Anytime!', 'Of course, see you soon', 'No problem at all'],
  greeting: ['Hey you! Good to hear from you', 'Morning! Coffee first?', 'Hello hello'],
  plan: ['That works for me', 'Count me in, I will be there early', 'Perfect, I will pack snacks', 'Yes! Let us do it'],
  voice: ['Just listened, you sound so cheerful', 'Ha, I love the voice notes. On it!', 'Got it, thanks for the update'],
  other: ['Ha, same here', 'Ok, noted', 'Sounds good to me', 'Love that', 'Tell me more later'],
};

export interface Turn {
  a: string;
  ra: string;
  emoji: string;
  b: string;
  rb: string;
  rv: string;
  voice: number;
}

/** What the card's conversation says, one turn per loop (the friend's lines are fixed, not picked). */
export const TURNS: Turn[] = [
  { a: 'Are we still on for Saturday?', ra: 'Yes! The 9:10 ferry, I booked us seats', emoji: '❤️', b: 'Which trail did you pick?', rb: 'The ridge, with the lighthouse at the top', rv: 'Ha, you sound out of breath already', voice: 4 },
  { a: 'I found the photos from last spring', ra: 'No way, send the one by the lake!', emoji: '😂', b: 'Sending the whole folder', rb: 'You are the best, bring snacks too', rv: 'Listening to this on the tram, brilliant', voice: 3 },
  { a: 'Thermos is packed', ra: 'I will bring the little stove', emoji: '🔥', b: 'Do we need the rain jackets?', rb: 'Light ones, drizzle after three', rv: 'Love it, see you at the pier', voice: 5 },
];
