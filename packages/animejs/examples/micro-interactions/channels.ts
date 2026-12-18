// One animation handle per key: a new interaction replaces the old one, so nothing piles up
type Handle = { cancel(): unknown };

export class Channels {
  private readonly map = new Map<unknown, Handle>();

  /** Register `anim` on `key`, cancelling whatever that key was still playing. */
  play<T extends Handle>(key: unknown, anim: T): T {
    this.map.get(key)?.cancel();
    this.map.set(key, anim);
    return anim;
  }

  cancel(key: unknown): void {
    this.map.get(key)?.cancel();
    this.map.delete(key);
  }

  /** Stop everything still running (keys are bounded: elements of the board). */
  dispose(): void {
    for (const h of this.map.values()) h.cancel();
    this.map.clear();
  }
}

/** Shared by every control: the channels, a toast sender, and timeouts cleared on unmount. */
export interface Ctx {
  ch: Channels;
  toast(title: string, body: string): void;
  later(fn: () => void, ms: number): void;
}
