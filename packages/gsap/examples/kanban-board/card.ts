// Kanban Board: builds one task card and draws its done checkmark (DrawSVG)
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import type { Live } from '../../shared/live.ts';
import { PEOPLE, TAGS, type ColId, type Task } from './data.ts';

gsap.registerPlugin(DrawSVGPlugin);

const CAL =
  '<svg class="kb-cal" viewBox="0 0 12 12" aria-hidden="true"><rect x="1.5" y="2.5" width="9" height="8" rx="1.8"/><path d="M1.5 5.2h9M4 1.2v2.4M8 1.2v2.4"/></svg>';
const CHECK =
  '<svg class="kb-check" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M5.6 10.4l3 3 5.8-6.4"/></svg>';
const ACTS =
  '<span class="kb-acts"><button type="button" class="kb-act" data-act="left" aria-label="Move to previous column">&#8249;</button><button type="button" class="kb-act" data-act="right" aria-label="Move to next column">&#8250;</button><button type="button" class="kb-act kb-del" data-act="delete" aria-label="Delete card">&times;</button></span>';

/** Builds a card element; the buttons are only there for the full view. */
export function buildCard(task: Task, col: ColId, id: number, actions: boolean): HTMLElement {
  const tag = TAGS.find((t) => t.id === task.tag)!;
  const who = PEOPLE[task.who];
  const card = document.createElement('article');
  card.className = 'kb-card';
  card.dataset.id = String(id);
  card.dataset.tag = task.tag;
  card.dataset.task = task.title;
  card.setAttribute('aria-label', `${task.title}, ${tag.label}, ${who.name}, due ${task.due}`);
  if (actions) card.tabIndex = 0;
  card.classList.toggle('is-done', col === 'done');
  card.innerHTML =
    `<span class="kb-grip" aria-hidden="true"></span><div class="kb-body"><div class="kb-row">` +
    `<span class="kb-tag" style="--h:${tag.hue}">${tag.label}</span>${actions ? ACTS : ''}</div>` +
    `<h4 class="kb-title">${task.title}</h4><div class="kb-foot">` +
    `<span class="kb-who" style="--h:${who.hue}" title="${who.name}">${who.initials}</span>` +
    `<span class="kb-due">${CAL}${task.due}</span>${CHECK}</div></div>`;
  return card;
}

/** Hides the tick so a card that lands in Done can draw it. */
export function resetCheck(card: HTMLElement): void {
  gsap.set(card.querySelector('.kb-check path'), { drawSVG: '0%' });
}

/** Draws the tick; per-input, so it goes through live. */
export function drawCheck(card: HTMLElement, live: Live): void {
  const tick = card.querySelector('.kb-check path');
  if (!tick) return;
  live.add(gsap.fromTo(tick, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, ease: 'power2.out' }));
  const ring = card.querySelector('.kb-check');
  live.add(gsap.fromTo(ring, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }));
}
