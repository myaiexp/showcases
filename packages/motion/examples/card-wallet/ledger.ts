// The ledger under the stack: the selected card's balance counting and its rows staggering in
import { motionValue, stagger } from 'motion';
import type { Ctx } from './ctx.ts';
import { CARDS, TOP_UP, type Purchase, type Tx } from './data.ts';
import { formatMoney, MAX_ROWS, settle } from './logic.ts';

export interface Ledger {
  /** Shows card `id`: its name, a balance that counts to it, rows that stagger in. */
  show(id: string): void;
  /** Takes a payment from card `id`, adding it (and a top-up if short) to the top of its rows. */
  charge(id: string, p: Purchase): void;
}

/** Builds the ledger into `parent`. The row nodes are a fixed pool, rewritten for each card. */
export function createLedger(parent: HTMLElement, ctx: Ctx, firstId: string): Ledger {
  const { live } = ctx;
  parent.innerHTML = `
    <div class="cw-lhead"><small></small><b class="cw-bal" aria-live="off"></b></div>
    <ul class="cw-rows">${'<li><i></i><span><b></b><small></small></span><em></em></li>'.repeat(MAX_ROWS)}</ul>`;
  const name = parent.querySelector<HTMLElement>('.cw-lhead small')!;
  const bal = parent.querySelector<HTMLElement>('.cw-bal')!;
  const rows = Array.from(parent.querySelectorAll<HTMLElement>('.cw-rows li'));

  const books = new Map(CARDS.map((c) => [c.id, { balance: c.start, txs: [...c.tx] }]));
  const shown = motionValue(books.get(firstId)!.balance);
  const paint = (): void => {
    bal.textContent = formatMoney(shown.get());
  };
  paint();
  live.onDispose(shown.on('change', paint));
  live.onDispose(() => shown.destroy());
  let current = firstId;

  const hue = (s: string): number => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);
  const paintRow = (li: HTMLElement, tx: Tx | undefined): void => {
    li.hidden = !tx;
    if (!tx) return;
    li.querySelector<HTMLElement>('i')!.textContent = tx.merchant[0]!;
    li.querySelector<HTMLElement>('i')!.style.setProperty('--h', String(hue(tx.merchant)));
    li.querySelector<HTMLElement>('b')!.textContent = tx.merchant;
    li.querySelector<HTMLElement>('small')!.textContent = tx.when;
    const em = li.querySelector<HTMLElement>('em')!;
    em.textContent = formatMoney(tx.cents, true);
    em.dataset.in = String(tx.cents > 0);
  };

  const show = (id: string): void => {
    current = id;
    const def = CARDS.find((c) => c.id === id)!;
    const book = books.get(id)!;
    name.textContent = `${def.bank} \u00b7 \u2022\u2022\u2022\u2022 ${def.last4}`;
    live.slot('ledger:balance').animate(shown, book.balance, { duration: 0.85, ease: 'easeOut' });
    rows.forEach((li, i) => paintRow(li, book.txs[i]));
    const visible = rows.filter((li) => !li.hidden);
    live.slot('ledger:rows').animate(visible, { opacity: [0, 1], y: [12, 0] }, { duration: 0.4, ease: 'easeOut', delay: stagger(0.06) });
  };
  show(firstId);

  return {
    show,
    charge(id, p) {
      const book = books.get(id)!;
      const next = settle(book.balance, p.cents, TOP_UP);
      if (next.toppedUp) book.txs.unshift({ merchant: 'Top-up', cents: TOP_UP, when: 'Just now' });
      book.txs.unshift({ merchant: p.merchant, cents: -p.cents, when: 'Just now' });
      book.txs.length = Math.min(book.txs.length, MAX_ROWS);
      book.balance = next.balance;
      if (id === current) show(id);
    },
  };
}
