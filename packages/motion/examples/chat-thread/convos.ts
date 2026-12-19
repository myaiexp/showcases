// The conversation list (wide layout) with a sliding selection pill, and the thread's header
import { motionValue, styleEffect } from 'motion';
import { avatarSvg } from './avatars.ts';
import { LAYOUT, SPRING, type Ctx } from './ctx.ts';
import { escapeHtml as esc, fmtClock, previewText, type Convo } from './logic.ts';

export interface List {
  select(c: Convo): void;
  update(c: Convo): void;
}

export interface Header {
  show(c: Convo): void;
  status(text: string): void;
}

export function buildList(ctx: Ctx, el: HTMLElement, convos: Convo[], open: (c: Convo) => void): List {
  const { live } = ctx;
  el.innerHTML = '<h2>Messages</h2><div class="ct-items"></div>';
  const items = el.querySelector<HTMLElement>('.ct-items')!;
  const byId = new Map<string, HTMLElement>();
  for (const c of convos) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ct-item';
    b.innerHTML = `<span class="ct-ava">${avatarSvg(c.seed, c.name)}</span><span class="ct-who"><b>${esc(c.name)}</b><small></small></span><span class="ct-when"><time></time><em></em></span>`;
    items.append(b);
    byId.set(c.id, b);
    if (!ctx.preview) b.addEventListener('click', () => open(c), { signal: ctx.signal });
  }

  const pill = document.createElement('span');
  pill.className = 'ct-pill';
  pill.setAttribute('data-layout-id', 'sel');
  // Corners are a motion value so the pill's layout animation does not squash them.
  const radius = motionValue(14);
  live.onDispose(styleEffect(pill, { borderRadius: radius }));
  live.onDispose(() => radius.destroy());

  const update = (c: Convo): void => {
    const b = byId.get(c.id)!;
    const last = c.msgs[c.msgs.length - 1];
    b.querySelector('small')!.textContent = last ? previewText(last) : '';
    b.querySelector('time')!.textContent = last ? fmtClock(last.at) : '';
    const em = b.querySelector<HTMLElement>('em')!;
    em.textContent = c.unread ? String(c.unread) : '';
    em.hidden = !c.unread;
  };
  convos.forEach(update);

  let current: HTMLElement | undefined;
  return {
    update,
    select(c) {
      const next = byId.get(c.id)!;
      update(c);
      items.querySelectorAll('[aria-current]').forEach((n) => n.removeAttribute('aria-current'));
      next.setAttribute('aria-current', 'true');
      const move = (): void => void next.prepend(pill);
      // The first selection just places the pill; later ones slide it between rows.
      if (!current) move();
      else live.slot(`${LAYOUT}:list`).layout(el, move, SPRING);
      current = next;
    },
  };
}

export function buildHeader(el: HTMLElement): Header {
  el.innerHTML = '<span class="ct-ava"></span><div class="ct-id"><b></b><small></small></div>';
  const ava = el.querySelector<HTMLElement>('.ct-ava')!;
  const name = el.querySelector('b')!;
  const status = el.querySelector('small')!;
  return {
    show(c) {
      ava.innerHTML = avatarSvg(c.seed, c.name);
      name.textContent = c.name;
      status.textContent = c.typing ? 'typing…' : c.status;
    },
    status: (t) => void (status.textContent = t),
  };
}
