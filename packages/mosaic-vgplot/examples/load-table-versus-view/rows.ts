// A small DOM table for query results: rebuilt on every call, styled by the stage's .input rules
export type Row = Record<string, unknown>;

function cell(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'bigint') return String(Number(v));
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toFixed(2);
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (Array.isArray(v) || (typeof v === 'object' && 'toArray' in (v as object))) {
    return `[${Array.from(v as Iterable<unknown>).map(cell).join(', ')}]`;
  }
  return String(v);
}

/** Replaces the children of `host` with a table of `rows` (columns default to the first row's keys). */
export function renderRows(host: HTMLElement, rows: Row[], cols?: string[]): void {
  const keys = cols ?? Object.keys(rows[0] ?? {});
  const wrap = document.createElement('div');
  wrap.className = 'input';
  const table = document.createElement('table');
  const head = table.createTHead().insertRow();
  for (const k of keys) head.appendChild(document.createElement('th')).textContent = k;
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    for (const k of keys) tr.insertCell().textContent = cell(row[k]);
  }
  wrap.append(table);
  host.replaceChildren(wrap);
}
