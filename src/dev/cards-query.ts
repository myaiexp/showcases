// Card check page: reads its query string and picks which examples to mount

export interface CardsQuery {
  pkg: string;
  /** Example slugs to mount, in this order; empty means a page of the gallery order. */
  slugs: string[];
  offset: number;
  /** Cards per page. 16 keeps WebGL galleries under the browser's live-context cap. */
  limit: number;
  /** Wait after a mount before judging the card, so async first frames land. */
  settleMs: number;
}

function int(params: URLSearchParams, key: string, fallback: number, min: number): number {
  const raw = params.get(key);
  if (raw === null || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min) throw new Error(`${key} must be an integer ≥ ${min}, got "${raw}"`);
  return n;
}

export function parseCardsQuery(search: string): CardsQuery {
  const params = new URLSearchParams(search);
  const pkg = params.get('pkg')?.trim();
  if (!pkg) throw new Error('Add ?pkg=<package slug> (and optionally &slugs=a,b or &offset=&limit=)');
  return {
    pkg,
    slugs: (params.get('slugs') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    offset: int(params, 'offset', 0, 0),
    limit: int(params, 'limit', 16, 1),
    settleMs: int(params, 'settle', 600, 0),
  };
}

/** The slugs to mount: the named ones (all must exist) or `limit` from `offset`. */
export function pickExamples(
  all: readonly string[],
  q: Pick<CardsQuery, 'slugs' | 'offset' | 'limit'>,
): string[] {
  if (q.slugs.length > 0) {
    const missing = q.slugs.filter((s) => !all.includes(s));
    if (missing.length > 0) throw new Error(`No such example: ${missing.join(', ')}`);
    return [...q.slugs];
  }
  return all.slice(q.offset, q.offset + q.limit);
}
