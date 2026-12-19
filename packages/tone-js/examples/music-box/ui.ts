// Music Box: the control strip under the case: brass buttons for winding, unrolling and the tune
export type Act = 'wind' | 'unroll' | 'page' | 'reset';

export interface Bar {
  readonly el: HTMLElement;
  setUnrolled(on: boolean): void;
  setPage(page: number): void;
  /** Shows the bar-switch button (paged sheet only). */
  showPage(on: boolean): void;
}

export function createBar(host: HTMLElement, onAct: (act: Act) => void, signal: AbortSignal): Bar {
  const el = document.createElement('div');
  el.className = 'mb-bar';
  const make = (act: Act, label: string, hint: string): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mb-btn';
    b.textContent = label;
    b.title = hint;
    b.dataset.act = act;
    el.append(b);
    return b;
  };
  make('wind', 'Wind', 'Wind the spring (Space)');
  const unroll = make('unroll', 'Unroll', 'Unroll the drum into an editable sheet (U)');
  const page = make('page', 'Bar 1', 'Switch between the two bars');
  make('reset', 'Original tune', 'Pin the original tune back on the drum');
  page.hidden = true;
  unroll.setAttribute('aria-pressed', 'false');
  host.append(el);
  el.addEventListener(
    'click',
    (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-act]');
      if (b) onAct(b.dataset.act as Act);
    },
    { signal },
  );
  return {
    el,
    setUnrolled(on) {
      unroll.textContent = on ? 'Roll up' : 'Unroll';
      unroll.setAttribute('aria-pressed', String(on));
    },
    setPage(p) {
      page.textContent = `Bar ${p + 1}`;
    },
    showPage(on) {
      if (page.hidden === on) page.hidden = !on;
    },
  };
}
