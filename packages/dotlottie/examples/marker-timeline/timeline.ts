// A strip over the animation: one block per marker, and a playhead at the current frame
import type { Marker } from '@lottiefiles/dotlottie-web';

const COLORS = ['#ffb703', '#fb5607', '#8ecae6', '#90be6d', '#c77dff'];

export interface Timeline {
  /** Moves the playhead to `frame` (of `total`). */
  at(frame: number): void;
  /** Highlights the block of the marker being played ('' for none). */
  active(name: string): void;
}

export function timeline(parent: HTMLElement, markers: Marker[], total: number, onPick: (name: string) => void): Timeline {
  const strip = document.createElement('div');
  strip.style.cssText = 'position:absolute;left:10px;right:10px;top:8px;height:24px;border-radius:5px;background:rgba(255,255,255,.08);z-index:1';
  const blocks = markers.map((m, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = m.name;
    b.style.cssText = `position:absolute;top:0;bottom:0;left:${(m.start / total) * 100}%;width:${((m.end - m.start) / total) * 100}%;
      border:0;border-radius:4px;background:${COLORS[i % COLORS.length]};color:#111;font:600 11px/24px ui-monospace,monospace;
      opacity:.45;cursor:pointer;overflow:hidden;padding:0`;
    b.addEventListener('click', () => onPick(m.name));
    strip.append(b);
    return b;
  });
  const head = document.createElement('div');
  head.style.cssText = 'position:absolute;top:-4px;bottom:-4px;width:2px;background:#fff;pointer-events:none';
  strip.append(head);
  parent.append(strip);
  return {
    at(frame) {
      head.style.left = `${(frame / total) * 100}%`;
    },
    active(name) {
      markers.forEach((m, i) => (blocks[i]!.style.opacity = m.name === name ? '1' : '.45'));
    },
  };
}
