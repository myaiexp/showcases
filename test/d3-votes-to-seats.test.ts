// Votes into Seats model: apportionment methods, hemicycle, district plans, election totals
import * as d3 from 'd3';
import { describe, expect, it } from 'vitest';
import { apportion, dhondt, hare, METHODS, quotientTable, sainteLague } from '../packages/d3/examples/votes-to-seats/apportion.ts';
import { chamberSeats, seatRadius } from '../packages/d3/examples/votes-to-seats/chamber.ts';
import { districtVotes, PLANS, TOTAL_SEATS } from '../packages/d3/examples/votes-to-seats/districts.ts';
import { elect, gallagher, MIN_SHARE, moveDivider, seatOwners } from '../packages/d3/examples/votes-to-seats/election.ts';

const WORKED = [100000, 80000, 30000, 20000];
const SHARES = [0.29, 0.23, 0.16, 0.12, 0.09, 0.06, 0.05];

describe('apportionment', () => {
  it("D'Hondt on the worked example", () => expect(dhondt(WORKED, 8)).toEqual([4, 3, 1, 0]));
  it('Sainte-Laguë and Hare on the same votes', () => {
    expect(sainteLague(WORKED, 8)).toEqual([3, 3, 1, 1]);
    expect(hare(WORKED, 8)).toEqual([3, 3, 1, 1]);
  });
  it('every method sums to the seat count', () => {
    for (const method of METHODS) {
      for (const seats of [1, 2, 5, 13, 35, 200]) {
        expect(d3.sum(apportion(method, [41234, 30011, 12000, 9000.5, 3333, 100], seats))).toBe(seats);
      }
    }
  });
  it('one seat goes to the plurality winner under every method', () => {
    for (const method of METHODS) expect(apportion(method, [10, 31, 30, 29], 1)).toEqual([0, 1, 0, 0]);
  });
  it('ties go to the party with more votes, then the earlier party', () => {
    expect(dhondt([100, 50, 50], 3)).toEqual([2, 1, 0]);
    expect(dhondt([100, 100], 1)).toEqual([1, 0]);
    expect(hare([50, 50], 1)).toEqual([1, 0]);
  });
  it('the quotient table lights exactly the seats won', () => {
    const table = quotientTable('dhondt', WORKED, 8);
    const lit = table.rows.filter((r) => r.label.startsWith('÷')).map((r) => r.cells.filter((c) => c.lit).length);
    expect(d3.sum(lit)).toBe(8);
  });
  it('a 200-seat table shows at most 8 divisor rows and says so', () => {
    const table = quotientTable('dhondt', [58000, 46000, 32000, 24000, 18000, 12000, 10000], 200);
    expect(table.rows.filter((r) => r.label.startsWith('÷')).length).toBe(8);
    expect(table.truncated).toBe(true);
    expect(table.note).toContain('200 seats');
  });
  it('single-seat tables show the votes and light the winner', () => {
    const table = quotientTable('hare', [10, 30, 20], 1);
    expect(table.rows).toHaveLength(1);
    expect(table.rows[0]!.cells.map((c) => c.lit)).toEqual([false, true, false]);
  });
});

describe('chamber', () => {
  it('places 200 distinct seats inside the half disc, left to right', () => {
    const seats = chamberSeats(200);
    expect(seats).toHaveLength(200);
    for (const s of seats) {
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(Math.hypot(s.x, s.y)).toBeLessThanOrEqual(1 + 1e-9);
    }
    expect(new Set(seats.map((s) => `${s.x.toFixed(6)},${s.y.toFixed(6)}`)).size).toBe(200);
    const angles = seats.map((s) => Math.atan2(s.y, s.x));
    expect(angles.every((a, i) => i === 0 || a <= angles[i - 1]! + 1e-9)).toBe(true);
  });
  it('handles tiny and odd counts', () => {
    for (const n of [0, 1, 2, 7, 13, 101]) expect(chamberSeats(n)).toHaveLength(n);
    expect(seatRadius(200)).toBeGreaterThan(0);
  });
});

describe('districts', () => {
  it('every plan has seat sizes summing to 200', () => {
    for (const plan of PLANS) expect(d3.sum(plan.sizes)).toBe(TOTAL_SEATS);
  });
  it('the 13-district plan is uneven', () => {
    const sizes = PLANS.find((p) => p.id === 'regions')!.sizes;
    expect(sizes).toHaveLength(13);
    expect(Math.max(...sizes)).toBeGreaterThanOrEqual(30);
    expect(Math.min(...sizes)).toBeLessThanOrEqual(6);
  });
  it('district votes are deterministic, positive and centred on the national shares', () => {
    for (const plan of PLANS) {
      const a = districtVotes(SHARES, plan, 5);
      expect(districtVotes(SHARES, plan, 5)).toEqual(a);
      expect(a.flat().every((v) => v > 0)).toBe(true);
      SHARES.forEach((s, p) => {
        const mean = d3.sum(a, (row) => row[p]!) / (TOTAL_SEATS * 1000);
        expect(Math.abs(mean - s)).toBeLessThan(0.003);
      });
    }
  });
  it('a different seed gives different districts', () => {
    const plan = PLANS[1]!;
    expect(districtVotes(SHARES, plan, 1)).not.toEqual(districtVotes(SHARES, plan, 2));
  });
});

describe('election', () => {
  it('seats sum to 200 for every plan and method', () => {
    for (const plan of PLANS) {
      for (const method of METHODS) {
        const o = elect(SHARES, plan, method);
        expect(d3.sum(o.seats)).toBe(TOTAL_SEATS);
        o.district.forEach((row, d) => expect(d3.sum(row)).toBe(plan.sizes[d]));
      }
    }
  });
  it('single-seat districts give first past the post', () => {
    const plan = PLANS.find((p) => p.id === 'single')!;
    for (const method of METHODS) {
      const o = elect(SHARES, plan, method);
      o.votes.forEach((v, d) => {
        const winner = v.indexOf(Math.max(...v));
        expect(o.district[d]![winner]).toBe(1);
      });
    }
  });
  it('one national district is the most proportional', () => {
    const national = elect(SHARES, PLANS[0]!, 'sainte').gallagher;
    const single = elect(SHARES, PLANS[3]!, 'sainte').gallagher;
    expect(national).toBeLessThan(0.5);
    expect(single).toBeGreaterThan(national * 5);
  });
  it('Gallagher is zero for a perfectly proportional result', () => {
    expect(gallagher([0.5, 0.3, 0.2], [100, 60, 40])).toBeCloseTo(0, 10);
    expect(gallagher([0.5, 0.5], [200, 0])).toBeCloseTo(50, 10);
  });
  it('seat owners are contiguous blocks in party order', () => {
    expect(seatOwners([2, 0, 3])).toEqual([0, 0, 2, 2, 2]);
  });
});

describe('divider drag', () => {
  it('moves votes only between the two neighbours and keeps the total', () => {
    const next = moveDivider(SHARES, 2, 0.6);
    expect(d3.sum(next)).toBeCloseTo(1, 12);
    next.forEach((s, i) => {
      if (i !== 2 && i !== 3) expect(s).toBe(SHARES[i]);
    });
    expect(next[2]).toBeCloseTo(0.08, 12);
    expect(next[3]).toBeCloseTo(0.2, 12);
  });
  it('clamps so neither party goes below the minimum', () => {
    const low = moveDivider(SHARES, 0, -1);
    expect(low[0]).toBeCloseTo(MIN_SHARE, 12);
    const high = moveDivider(SHARES, 5, 2);
    expect(high[6]).toBeCloseTo(MIN_SHARE, 12);
    expect(d3.sum(high)).toBeCloseTo(1, 12);
  });
});
