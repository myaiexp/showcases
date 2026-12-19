// Card check page query parsing and example selection
import { describe, expect, it } from 'vitest';
import { parseCardsQuery, pickExamples } from './cards-query.ts';

describe('card check query', () => {
  it('reads pkg, slugs and paging with defaults', () => {
    expect(parseCardsQuery('?pkg=zdog')).toEqual({
      pkg: 'zdog',
      slugs: [],
      offset: 0,
      limit: 16,
      settleMs: 600,
      keep: null,
      warnFails: false,
    });
    expect(parseCardsQuery('?pkg=g6&slugs=a,%20b,,c&offset=32&limit=8&settle=1500&keep=3')).toEqual({
      pkg: 'g6',
      slugs: ['a', 'b', 'c'],
      offset: 32,
      limit: 8,
      settleMs: 1500,
      keep: 3,
      warnFails: false,
    });
    expect(parseCardsQuery('?pkg=ag-charts&warn=fail').warnFails).toBe(true);
  });

  it('rejects a missing package and nonsense numbers', () => {
    expect(() => parseCardsQuery('')).toThrow(/pkg=/);
    expect(() => parseCardsQuery('?pkg=zdog&limit=0')).toThrow(/limit/);
    expect(() => parseCardsQuery('?pkg=zdog&offset=-1')).toThrow(/offset/);
    expect(() => parseCardsQuery('?pkg=zdog&settle=x')).toThrow(/settle/);
    expect(() => parseCardsQuery('?pkg=zdog&keep=0')).toThrow(/keep/);
    expect(() => parseCardsQuery('?pkg=zdog&warn=yes')).toThrow(/warn/);
  });

  it('picks named slugs in the order given, else a page of the gallery order', () => {
    const all = ['a', 'b', 'c', 'd', 'e'];
    expect(pickExamples(all, { slugs: ['d', 'a'], offset: 0, limit: 16 })).toEqual(['d', 'a']);
    expect(() => pickExamples(all, { slugs: ['a', 'zz'], offset: 0, limit: 16 })).toThrow(/zz/);
    expect(pickExamples(all, { slugs: [], offset: 1, limit: 3 })).toEqual(['b', 'c', 'd']);
    expect(pickExamples(all, { slugs: [], offset: 4, limit: 3 })).toEqual(['e']);
  });
});
