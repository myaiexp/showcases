// Card check page: the cap on how many cards stay mounted at once
import { describe, expect, it } from 'vitest';
import { LiveCards } from './live-cards.ts';

function setup(keep: number | null) {
  const ran: string[] = [];
  const failed: [string, string][] = [];
  const live = new LiveCards<string>(keep, (key, err) => failed.push([key, String(err)]));
  const add = (key: string, throws = false): void =>
    live.add(key, () => {
      ran.push(key);
      if (throws) throw new Error(`${key} broke`);
    });
  return { live, add, ran, failed };
}

describe('LiveCards', () => {
  it('keeps every card when there is no cap', () => {
    const { live, add, ran } = setup(null);
    for (const k of ['a', 'b', 'c', 'd']) {
      expect(live.makeRoom()).toEqual([]);
      add(k);
    }
    expect(ran).toEqual([]);
    expect(live.size).toBe(4);
  });

  it('cleans up the oldest cards so the next mount stays within the cap', () => {
    const { live, add, ran } = setup(2);
    expect(live.makeRoom()).toEqual([]);
    add('a');
    expect(live.makeRoom()).toEqual([]);
    add('b');
    expect(live.makeRoom()).toEqual(['a']);
    add('c');
    expect(ran).toEqual(['a']);
    expect(live.makeRoom()).toEqual(['b']);
    expect(live.size).toBe(1);
  });

  it('reports a cleanup that throws and still releases the card', () => {
    const { live, add, failed } = setup(1);
    add('a', true);
    expect(live.makeRoom()).toEqual(['a']);
    expect(failed).toEqual([['a', 'Error: a broke']]);
    expect(live.size).toBe(0);
  });

  it('releases every remaining card in mount order', () => {
    const { live, add, ran } = setup(3);
    add('a');
    add('b', true);
    add('c');
    expect(live.releaseAll()).toEqual(['a', 'b', 'c']);
    expect(ran).toEqual(['a', 'b', 'c']);
    expect(live.size).toBe(0);
  });
});
