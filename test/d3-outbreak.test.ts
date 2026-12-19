// Outbreak model: town network, SIR day step, run state
import * as d3 from 'd3';
import { describe, expect, it } from 'vitest';
import { createRun } from '../packages/d3/examples/outbreak/run.ts';
import { counts, herdThreshold, I, initial, infect, pFor, R, S, step, V } from '../packages/d3/examples/outbreak/sir.ts';
import { buildTown, meanContacts } from '../packages/d3/examples/outbreak/town.ts';

const SEED = 1001;
const town = buildTown(SEED);
const contacts = meanContacts(town);
const linked = new Set(town.links.map(([a, b]) => `${a}-${b}`));
const isLink = (a: number, b: number): boolean => linked.has(a < b ? `${a}-${b}` : `${b}-${a}`);

describe('town', () => {
  it('is the same for the same seed and different for another', () => {
    expect(buildTown(SEED)).toEqual(town);
    expect(buildTown(SEED + 1).links).not.toEqual(town.links);
  });

  it('has 300 people, 4 to 6 neighbourhoods, and about a thousand links', () => {
    expect(town.n).toBe(300);
    expect(town.hoods).toBeGreaterThanOrEqual(4);
    expect(town.hoods).toBeLessThanOrEqual(6);
    expect(town.links.length).toBeGreaterThan(800);
    expect(town.links.length).toBeLessThan(1300);
  });

  it('has no self-loops or duplicate links, and kinds line up with links', () => {
    expect(linked.size).toBe(town.links.length);
    expect(town.kind).toHaveLength(town.links.length);
    for (const [a, b] of town.links) expect(a).toBeLessThan(b);
  });

  it('links households fully, in households of 1 to 5', () => {
    const byHome = d3.group(d3.range(town.n), (i) => town.home[i]);
    for (const members of byHome.values()) {
      expect(members.length).toBeGreaterThanOrEqual(1);
      expect(members.length).toBeLessThanOrEqual(5);
      for (const a of members) for (const b of members) if (a < b) expect(isLink(a, b)).toBe(true);
    }
  });

  it('puts everyone in a school or workplace of 8 to 25 that is not fully linked', () => {
    const groups = [...d3.group(d3.range(town.n), (i) => town.group[i]).values()];
    for (const g of groups) {
      expect(g.length).toBeGreaterThanOrEqual(8);
      expect(g.length).toBeLessThanOrEqual(25);
    }
    const workLinks = town.links.filter((_, j) => town.kind[j] === 1).length;
    const full = d3.sum(groups, (g) => (g.length * (g.length - 1)) / 2);
    expect(workLinks).toBeLessThan(full / 2);
  });
});

describe('a day of an outbreak', () => {
  const p = pFor(3.4, contacts, 5);

  function runDays(seed: number, mask: Uint8Array, prob: number, days: number) {
    const rand = d3.randomLcg(seed);
    let state = infect(initial(town.n, mask), mask.indexOf(0));
    const trail = [state];
    for (let d = 0; d < days; d++) {
      state = step(state, town.links, prob, 5, rand);
      trail.push(state);
    }
    return trail;
  }

  const mask = new Uint8Array(town.n);
  for (const i of d3.range(town.n).filter((i) => i % 3 === 0)) mask[i] = 1;

  it('is deterministic for a seed', () => {
    const a = runDays(5, mask, p, 25);
    const b = runDays(5, mask, p, 25);
    expect(a.map((s) => [...s.status])).toEqual(b.map((s) => [...s.status]));
    expect(a.map((s) => s.events)).toEqual(b.map((s) => s.events));
  });

  it('conserves S + I + R + V after every day', () => {
    for (const s of runDays(8, mask, p, 30)) expect(d3.sum(counts(s))).toBe(town.n);
  });

  it('never changes a vaccinated person', () => {
    for (const s of runDays(9, mask, p, 30)) {
      for (let i = 0; i < town.n; i++) if (mask[i]) expect(s.status[i]).toBe(V);
    }
  });

  it('infects only along links, from someone who was infectious', () => {
    const trail = runDays(10, mask, p, 25);
    let total = 0;
    for (let d = 1; d < trail.length; d++) {
      for (const [from, to] of trail[d]!.events) {
        total++;
        expect(isLink(from, to)).toBe(true);
        expect(trail[d - 1]!.status[from]).toBe(I);
        expect(trail[d - 1]!.status[to]).toBe(S);
        expect(trail[d]!.status[to]).toBe(I);
      }
    }
    expect(total).toBeGreaterThan(10);
  });

  it('keeps people infectious for exactly the course, then recovers them', () => {
    const trail = runDays(11, new Uint8Array(town.n), 0, 8);
    expect(trail[4]!.status.indexOf(I)).toBeGreaterThanOrEqual(0);
    expect(trail[5]!.status.indexOf(I)).toBe(-1);
    expect(counts(trail[5]!)[R]).toBe(1);
  });

  it('dies out with a tiny p, on the test seed', () => {
    const last = runDays(12, new Uint8Array(town.n), 0.001, 40).at(-1)!;
    expect(counts(last)[I]).toBe(0);
    expect(counts(last)[R]).toBeLessThan(5);
  });

  it('dies out at R0 below 1, on the test seed', () => {
    const run = createRun(town, SEED, 0.8);
    run.setCoverage(0);
    run.start();
    for (let d = 0; d < 200 && run.phase === 'running'; d++) run.advance();
    expect(run.phase).toBe('done');
    expect(run.history.at(-1)![R]).toBeLessThan(40);
  });
});

describe('the run', () => {
  it('vaccinates the asked share, the same people each time until rerolled', () => {
    const run = createRun(town, SEED);
    run.setCoverage(0.4);
    const first = [...run.vaccinated];
    expect(d3.sum(first)).toBe(120);
    run.setCoverage(0.75);
    run.setCoverage(0.4);
    expect([...run.vaccinated]).toEqual(first);
    run.reroll();
    run.setCoverage(0.4);
    expect([...run.vaccinated]).not.toEqual(first);
  });

  it('lets a person be vaccinated by hand only before it starts, and never infects them', () => {
    const run = createRun(town, SEED, 4);
    run.setCoverage(0.5);
    const person = run.vaccinated.indexOf(0);
    expect(run.toggle(person)).toBe(true);
    expect(run.vaccinated[person]).toBe(1);
    expect(run.start(person)).toBe(true);
    expect(run.state.status[person]).toBe(V);
    expect(run.toggle(person)).toBe(false);
    expect(run.seed(person)).toBe(false);
  });

  it('ends when no one is infectious, and a vaccinated town beats a big outbreak', () => {
    const final = (coverage: number): number => {
      const run = createRun(town, SEED, 4);
      run.setCoverage(coverage);
      run.start();
      while (run.phase === 'running') run.advance();
      expect(run.phase).toBe('done');
      for (const c of run.history) expect(d3.sum(c)).toBe(town.n);
      return run.history.at(-1)![R];
    };
    expect(final(0)).toBeGreaterThan(200);
    expect(final(0.9)).toBeLessThan(40);
  });

  it('maps R0 to p and the herd threshold', () => {
    expect(pFor(3, 6, 5) * 6 * 5).toBeCloseTo(3);
    expect(herdThreshold(4)).toBeCloseTo(0.75);
    expect(herdThreshold(0.8)).toBe(0);
  });
});
