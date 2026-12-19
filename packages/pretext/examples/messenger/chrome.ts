// The app's frame: sidebar (crew and channels), header with the group's avatars, and the chat column
import { CREW, crew, ME } from './thread.ts';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent?.append(e);
  return e;
}

function avatar(who: number, cls = 'av'): HTMLElement {
  const a = el('div', cls, crew(who).name[0]);
  a.style.background = crew(who).color;
  return a;
}

export type Chrome = { root: HTMLElement; app: HTMLElement; chat: HTMLElement; head: HTMLElement; tools: HTMLElement };

const CHANNELS: Array<[string, number]> = [['crew', 0], ['route', 3], ['galley', 0], ['gear', 1], ['weather', 0]];

function sidebar(parent: HTMLElement): void {
  const side = el('aside', 'side', undefined, parent);
  el('div', 'brand', 'Helmsman', side);
  el('div', 'sec', 'Channels', side);
  for (const [name, unread] of CHANNELS) {
    const row = el('div', name === 'crew' ? 'chan on' : 'chan', undefined, side);
    el('span', 'hash', '#', row);
    el('span', 'nm', name, row);
    if (unread) el('span', 'badge', String(unread), row);
  }
  el('div', 'sec', 'Crew', side);
  CREW.forEach((c, i) => {
    const row = el('div', 'person', undefined, side);
    const a = avatar(i, 'av sm');
    el('span', 'dot', undefined, a);
    row.append(a);
    el('span', 'nm', i === ME ? `${c.name} (you)` : c.name, row);
  });
}

export function buildChrome(parent: HTMLElement): Chrome {
  const root = el('div', 'msgr', undefined, parent);
  const app = el('div', 'app', undefined, root);
  sidebar(app);
  const chat = el('section', 'chat', undefined, app);
  const head = el('header', 'head', undefined, chat);
  const stack = el('div', 'stack', undefined, head);
  CREW.forEach((_, i) => stack.append(avatar(i, 'av sm')));
  const titles = el('div', 'titles', undefined, head);
  el('div', 'title', 'Sailing week', titles);
  el('div', 'sub', CREW.map((c) => c.name).join(', '), titles);
  const tools = el('div', 'tools', undefined, head);
  return { root, app, chat, head, tools };
}
