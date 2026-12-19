// Per-voice booking: an envelope's automation may only ever be booked forward in time; no Tone
/**
 * Each firefly's envelope is monophonic, and Tone's triggerAttack/Release cancel every automation event
 * after their time. So a voice may only be booked at or after the end of what it already has: chirps
 * from the loops, answers to calls and chorus beats all go through here, and none can reach back
 * and wipe an earlier booking.
 */
export class Bookings {
  private readonly until: number[];

  constructor(count: number) {
    this.until = new Array<number>(count).fill(0);
  }

  /** When voice `i` is next free. */
  freeAt(i: number): number {
    return this.until[i]!;
  }

  /** Books `span` seconds at exactly `time`; false (and nothing booked) when the voice is busy then. */
  book(i: number, time: number, span: number): boolean {
    if (time < this.until[i]!) return false;
    this.until[i] = time + span;
    return true;
  }

  /** Books `span` seconds at the first free time at or after `time`, and returns that time. */
  bookAfter(i: number, time: number, span: number): number {
    const at = Math.max(time, this.until[i]!);
    this.until[i] = at + span;
    return at;
  }

  /** Keeps voice `i` busy until `time` (never earlier than it already is). */
  hold(i: number, time: number): void {
    this.until[i] = Math.max(this.until[i]!, time);
  }
}
