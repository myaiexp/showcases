// Trip list (sidebar when wide, chips when compact) with a highlight that slides between trips
import type { Live } from '../../shared/live.ts';
import { PHOTOS, TRIPS, photosOf } from './data.ts';
import { artHtml } from './photos.ts';

const SLIDE = { type: 'spring', visualDuration: 0.4, bounce: 0.15 } as const;

export interface Trips {
  setActive(trip: number): void;
}

export function buildTrips(nav: HTMLElement, live: Live, signal: AbortSignal, onPick: (trip: number) => void): Trips {
  const buttons = TRIPS.map((trip, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'trip';
    b.setAttribute('data-layout', 'position');
    b.innerHTML = `<span class="cover">${artHtml(PHOTOS[trip.cover]!)}</span><span class="name"></span><span class="meta"></span>`;
    b.querySelector('.name')!.textContent = trip.name;
    b.querySelector('.meta')!.textContent = `${trip.month} · ${photosOf(i).length}`;
    b.addEventListener('click', () => onPick(i), { signal });
    nav.append(b);
    return b;
  });

  let mark: HTMLElement | undefined;
  let active = -1;
  // The highlight is one element per move, matched by its layout id: removing it from one
  // trip and adding it to the next makes animateLayout carry it across.
  const place = (trip: number): void => {
    mark?.remove();
    mark = document.createElement('i');
    mark.className = 'mark';
    mark.setAttribute('data-layout-id', 'trip-mark');
    buttons[trip]!.prepend(mark);
    buttons.forEach((b, i) => b.classList.toggle('on', i === trip));
    // Chips scroll sideways: keep the active one in view.
    const b = buttons[trip]!;
    nav.scrollLeft = b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2;
  };

  return {
    setActive(trip) {
      if (trip === active) return;
      const first = active < 0;
      active = trip;
      if (first) return place(trip);
      live.slot('trips:mark').layout(nav, () => place(trip), SLIDE);
    },
  };
}
