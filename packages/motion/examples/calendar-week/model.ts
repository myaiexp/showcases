// The events: who is on the calendar, the cap on made ones, slot keys
import { CAL_IDS, NEW_TITLES, baseEvents, type CalId, type Ev } from './data.ts';
import { CAP, NEW_DUR, POOL, SlotPool, clampStart } from './logic.ts';

export class Model {
  readonly events = new Map<number, Ev>();
  private readonly pool = new SlotPool(POOL);
  private readonly slots = new Map<number, number>();
  private made: number[] = [];
  private seq = 1000;
  private n = 0;

  constructor(base: Ev[] = baseEvents()) {
    for (const e of base) {
      this.events.set(e.id, e);
      this.slots.set(e.id, this.pool.take());
    }
  }

  /** The animation-slot prefix of an event: bounded, since slots are handed back on removal. */
  key(id: number): string {
    return `ev${this.slots.get(id) ?? 0}`;
  }

  /** Adds a 30-minute event; past the cap the oldest made one is removed first and returned. */
  add(day: number, start: number): { ev: Ev; evicted?: Ev } {
    let evicted: Ev | undefined;
    if (this.made.length >= CAP) evicted = this.remove(this.made[0]!);
    const cal: CalId = CAL_IDS[this.n % CAL_IDS.length]!;
    const ev: Ev = { id: this.seq++, title: NEW_TITLES[this.n % NEW_TITLES.length]!, cal, day, start: clampStart(start, NEW_DUR), dur: NEW_DUR, made: true };
    this.n++;
    this.events.set(ev.id, ev);
    this.slots.set(ev.id, this.pool.take());
    this.made.push(ev.id);
    return { ev, evicted };
  }

  remove(id: number): Ev | undefined {
    const ev = this.events.get(id);
    if (!ev) return undefined;
    this.events.delete(id);
    const slot = this.slots.get(id);
    if (slot !== undefined) this.pool.give(slot);
    this.slots.delete(id);
    this.made = this.made.filter((m) => m !== id);
    return ev;
  }

  onDay(day: number): Ev[] {
    return [...this.events.values()].filter((e) => e.day === day);
  }

  count(cal: CalId): number {
    let n = 0;
    for (const e of this.events.values()) if (e.cal === cal) n++;
    return n;
  }
}
