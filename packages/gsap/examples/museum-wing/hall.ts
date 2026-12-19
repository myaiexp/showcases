// Museum Wing hall: builds the strip of rooms, paintings, plaques, lights and benches
import { paint } from './art.ts';
import { MUSEUM, ROOMS, type Painting } from './data.ts';

export interface Slot {
  data: Painting;
  room: number;
  el: HTMLElement;
  light: HTMLElement;
  drift: HTMLElement;
  frame: HTMLButtonElement;
  plaque: HTMLElement;
  /** the plaque's description, which is split into lines */
  note: HTMLElement;
}

export interface Hall {
  strip: HTMLElement;
  rooms: HTMLElement[];
  slots: Slot[];
}

const div = (cls: string, parent?: Element): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = cls;
  parent?.append(d);
  return d;
};
const text = (tag: 'p' | 'h3' | 'span', cls: string, s: string, parent: Element): HTMLElement => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = s;
  parent.append(e);
  return e;
};

const luminance = (hex: string): number => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

/** Builds the whole hall once; its size comes from the --h custom property on an ancestor */
export function buildHall(): Hall {
  const strip = div('mw-hall');
  const rooms: HTMLElement[] = [];
  const slots: Slot[] = [];

  ROOMS.forEach((room, ri) => {
    const roomEl = div('mw-room', strip);
    roomEl.style.setProperty('--wall', room.wall);
    roomEl.style.setProperty('--wall2', room.wall2);
    roomEl.style.setProperty('--floor', room.floor);
    roomEl.style.setProperty('--ink', luminance(room.wall) > 0.5 ? '#2b241b' : '#eee4cf');
    rooms.push(roomEl);

    const title = div('mw-roomtitle', roomEl);
    text('span', 'mw-num', room.numeral, title);
    text('span', 'mw-rname', room.name, title);
    text('span', 'mw-wing', ri === 0 ? MUSEUM.wing : MUSEUM.name, title);

    room.paintings.forEach((data) => {
      const slot = div('mw-slot', roomEl);
      slot.style.setProperty('--ar', String(data.ar));
      const light = div('mw-light', slot);
      div('mw-glow', light);
      div('mw-bulb', light);
      const pic = div('mw-pic', slot);
      const drift = div('mw-drift', pic);
      const frame = document.createElement('button');
      frame.type = 'button';
      frame.tabIndex = -1; // the arrows step paintings; a focused off-screen frame would scroll the hidden stage
      frame.style.setProperty('--ar', String(data.ar));
      frame.className = 'mw-frame';
      frame.setAttribute('aria-label', `Inspect ${data.title} by ${data.artist}`);
      frame.append(paint(data.kind, data.seed, data.ar, data.palette));
      drift.append(frame);
      const plaque = div('mw-plaque', slot);
      text('span', 'mw-artist', data.artist, plaque);
      text('h3', 'mw-title', data.title, plaque);
      text('span', 'mw-meta', `${data.year}. ${data.medium}. ${data.movement}.`, plaque);
      const note = text('p', 'mw-note', data.note, plaque);
      slots.push({ data, room: ri, el: slot, light, drift, frame, plaque, note });
    });

    const bench = div('mw-bench', roomEl);
    div('mw-seat', bench);
    div('mw-legs', bench);
    if (ri < ROOMS.length - 1) {
      const arch = div('mw-arch', strip);
      arch.style.setProperty('--next', ROOMS[ri + 1]?.wall ?? '#000');
      div('mw-opening', arch);
    }
  });
  div('mw-end mw-exit', strip);
  return { strip, rooms, slots };
}
