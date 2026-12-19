// The crew's conversation: a phrase bank and a seeded generator that writes a sailing week
export type Member = { name: string; color: string };
export type Msg = { id: number; who: number; ts: number; text: string };
export type Phase = 'plan' | 'sail';

/** Index 0 is the reader. */
export const CREW: Member[] = [
  { name: 'Joon', color: '#e07a5f' },
  { name: 'Mara', color: '#3d8c95' },
  { name: 'Ines', color: '#8e6bbf' },
  { name: 'Pekka', color: '#c9953a' },
];
export const ME = 0;

/** The crew member at index `who`. */
export const crew = (who: number): Member => CREW[who]!;

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rand = () => number;
const pick = <T>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

const SHORT = [
  'ok', 'yes!', 'same', 'on it', 'haha', 'perfect', 'agreed', 'nope', 'later', 'wait what', 'done', 'good call', '+1',
  'thanks {m}', 'love it :sun:', ':anchor:', ':wave: :wave:', 'ha, fair', 'ugh', 'sure', 'right', 'noted', 'brilliant', 'yep, me too',
  'on my way', 'give me ten', 'oh no :fish:', 'nice one {m}', 'tonight?', 'maybe', 'what time?', 'hm.',
];
const PLAN = [
  'I booked the sloop for {n} nights, the deposit is paid.',
  'Can someone check the {tag} list before Friday?',
  '{m} did you get the chart for the {place} leg?',
  'We should leave by {t} to catch the tide at {place}.',
  'Total for the boat comes to about {n}0 euros each. :anchor:',
  'I can bring the stove and two gas bottles.',
  'Somebody has to own {tag}. I nominate {m}.',
  'The forecast says light winds the first two days, then a proper breeze.',
  '**Reminder:** lifejackets and a warm layer, even if it looks like summer.',
  'The berth plan: two in the forepeak, one in the saloon, one in the quarter berth.',
  'I printed the tide tables and the harbour notes, they live in the nav bag.',
  'What if we sail to {place} first and decide on {place2} once we see the wind?',
  'Groceries: I can do the big shop on the Thursday, {m} takes {tag}.',
  'Please send me your dietary stuff so the galley plan holds up. :fish:',
  'The skipper briefing is at {t} on Saturday, at the dock.',
  'I have never done a night passage, so I would like to practise with the others around.',
  'Spare fenders are cheap, let me order four.',
  'The marina wants the crew list by Monday. :compass:',
  'Does anyone own a handheld VHF? Ours is a bit sad.',
  'Budget check: fuel, harbour fees and food should land around {n}0 each.',
  'We need a plan for seasickness. Tablets, ginger, a horizon, all of it.',
  'Let me know if the {place} route is too long, we can always cut to {place2}.',
  'Knots practice tonight at mine? :knot: Bring rope if you have any.',
];
const SAIL = [
  'Wind is {kn} knots from the west and the sea is lively. :wave:',
  'Reef in now, {m} take the helm please.',
  'We passed {place} at {t}, everything is on schedule.',
  'Dinner is pasta, again, but with fresh basil from the harbour. :sun:',
  'The tide turned early, we are crawling.',
  'Anchored in {place}, flat calm, the water is glass.',
  'Someone left the hatch open and the saloon got a free shower.',
  '**Watch change at {t}.** {m} is up, then me.',
  'Dolphins off the bow! Come up, come up! :fish:',
  'Log: {n} nautical miles since breakfast, average {kn} knots.',
  'The new route to {place2} looks better. Less motoring, more sailing. :sail:',
  'It is properly cold on the night watch, bring the big jacket.',
  'The kettle fell off the stove and nobody was hurt, just the tea.',
  'Fog has rolled in, radar on, horn ready, nothing to worry about.',
  'I caught a fish, or the fish caught me. Either way: dinner. :fish:',
  'Let us tie up in {place} tonight, the forecast gets worse after midnight.',
  'The sunrise from the cockpit this morning was ridiculous. :sun:',
  'Engine is quiet, sails are full, we are doing {kn} over the ground.',
  'Showers at the marina are {n} euros, worth every cent.',
  'Can someone update the {tag} notes? I lost track of where we are.',
  'Stars are out and the phosphorescence behind the boat is unreal. :moon:',
  'We lost the burgee but the boat is fine. Shopping in {place}.',
  'Slept like a stone. Who made the coffee? :anchor:',
];
const EXTRA = [
  'Also, remember to charge the headlamps.', 'Honestly, I am just happy to be here.', 'More on that later.',
  'If it gets worse, we turn back, no heroics.', 'Thanks everyone for the patience.', 'Photos in the album tonight!',
  'That is the plan, unless the weather has other ideas.', 'Let me know what you think {m}.',
];
const REPLY = [
  'Got it {m}, on it.', 'Sounds good! :wave:', 'Give me a minute, I will check the {tag} notes.', 'Ha, yes. Exactly that.',
  'Not sure yet {m}, will tell you after the next tack.', 'Perfect. :anchor:', 'Agreed, let us do that.', 'Good idea, I was about to say the same.',
  'Hm, I would wait for the wind to settle first.', 'Yes please! :sun:', 'Done, it is all in {tag}.', 'Love it. See you at {t}.',
];
const PLACES = ['Hanko', 'Utö', 'Nagu', 'Korpo', 'Mariehamn', 'Rödhamn', 'Jurmo', 'Kökar', 'Sälen', 'Berghamn'];
const TAGS = ['#route', '#galley', '#gear', '#weather', '#berths', '#logbook'];

export function mention(who: number): string {
  return `@${crew(who).name}`;
}

function fill(r: Rand, tpl: string, who: number): string {
  const others = CREW.map((_, i) => i).filter((i) => i !== who);
  return tpl
    .replace(/\{m\}/g, () => mention(pick(r, others)))
    .replace(/\{tag\}/g, () => pick(r, TAGS))
    .replace(/\{place2?\}/g, () => pick(r, PLACES))
    .replace(/\{n\}/g, () => String(2 + Math.floor(r() * 8)))
    .replace(/\{kn\}/g, () => String(8 + Math.floor(r() * 17)))
    .replace(/\{t\}/g, () => `${String(Math.floor(r() * 24)).padStart(2, '0')}:${pick(r, ['00', '15', '30', '45'])}`);
}

/** One message body: mostly short, sometimes a sentence, sometimes a paragraph of up to four. */
export function compose(r: Rand, phase: Phase, who: number): string {
  const bank = phase === 'plan' ? PLAN : SAIL;
  const roll = r();
  if (roll < 0.34) return fill(r, pick(r, SHORT), who);
  const n = roll < 0.78 ? 1 : roll < 0.9 ? 2 : roll < 0.97 ? 3 : 4;
  const parts: string[] = [];
  for (let i = 0; i < n; i++) parts.push(pick(r, i > 0 && r() < 0.3 ? EXTRA : bank));
  return fill(r, parts.join(' '), who);
}

/** A crew member's answer to what the reader just sent: names the reader when `asked` mentions anyone. */
export function answer(r: Rand, asked: string): { who: number; text: string } {
  const named = CREW.findIndex((c, i) => i !== ME && asked.toLowerCase().includes(`@${c.name.toLowerCase()}`));
  const who = named > 0 ? named : 1 + Math.floor(r() * (CREW.length - 1));
  return { who, text: fill(r, pick(r, REPLY), who) };
}

export function nextWho(r: Rand, prev: number): number {
  return r() < 0.3 ? prev : (prev + 1 + Math.floor(r() * (CREW.length - 1))) % CREW.length;
}

/** `count` messages ending at `endTs`, spread over days (08:00 to 23:00 each), planning first, then the week. */
export function generateThread(count: number, seed: number, endTs: number, days = 120): Msg[] {
  const r = rng(seed);
  const nDays = Math.max(1, Math.min(days, Math.ceil(count / 4)));
  const weights = Array.from({ length: nDays }, () => 0.15 + r() * r());
  const sum = weights.reduce((a, b) => a + b, 0);
  const msgs: Msg[] = [];
  const end = new Date(endTs);
  let who = 1;
  for (let d = 0; d < nDays; d++) {
    const left = count - msgs.length;
    const here = d === nDays - 1 ? left : Math.min(left, Math.max(1, Math.round((weights[d]! / sum) * count)));
    const day = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (nDays - 1 - d));
    const from = day.getTime() + 8 * 3600e3;
    const to = d === nDays - 1 ? endTs : day.getTime() + 23 * 3600e3;
    for (let k = 0; k < here; k++) {
      const ts = Math.min(to, from + ((k + r() * 0.8) / here) * Math.max(0, to - from));
      who = nextWho(r, who);
      const phase: Phase = msgs.length < count * 0.7 ? 'plan' : 'sail';
      msgs.push({ id: msgs.length, who, ts, text: compose(r, phase, who) });
    }
  }
  return msgs;
}

/** The next message in a live conversation (the sailing week). */
export function liveMessage(r: Rand, prev: Msg, ts: number): Msg {
  const who = nextWho(r, prev.who);
  return { id: prev.id + 1, who, ts, text: compose(r, 'sail', who) };
}
