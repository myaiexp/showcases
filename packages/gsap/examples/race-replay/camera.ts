// Race Replay: the camera: tweens the SVG's viewBox (attr plugin) to the overview, or toward a followed runner as it moves
import { gsap } from 'gsap';
import type { Live } from '../../shared/live.ts';
import type { Pt } from './geom.ts';

export interface Camera {
  /** Follows runner `n`, or zooms out to the overview for null. */
  follow(n: number | null): void;
  readonly following: number | null;
  /** Chases the followed runner's current position (call as the race moves). */
  track(): void;
  /** Re-fits the box after the piece was resized. */
  fit(): void;
}

interface Opts {
  svg: SVGSVGElement;
  live: Live;
  /** Map position of runner `n` right now. */
  pointOf(n: number): Pt;
  onFollow(n: number | null): void;
}

const MAP_W = 1000;
const MAP_H = 600;

export function createCamera({ svg, live, pointOf, onFollow }: Opts): Camera {
  let following: number | null = null;
  // The zoom in or out is its own eased move; chasing starts once it has landed
  let settledAt = 0;
  let lastTrack = 0;

  const size = (): [number, number] => [Math.max(1, svg.clientWidth), Math.max(1, svg.clientHeight)];

  /** The viewBox that shows `w` map units across, centred on (cx, cy), at the piece's aspect. */
  const box = (cx: number, cy: number, w: number): string => {
    const [W, H] = size();
    const h = (w * H) / W;
    return `${(cx - w / 2).toFixed(1)} ${(cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  };

  /** The whole map, fitted: wide pieces gain width, tall ones height. */
  const overview = (): string => {
    const [W, H] = size();
    return box(MAP_W / 2, MAP_H / 2, Math.max(MAP_W, (MAP_H * W) / H));
  };

  const zoomWidth = (): number => Math.min(420, Math.max(300, size()[0] / 2.6));

  /** Map units per pixel, so markers, labels and strokes keep their on-screen size at any zoom. */
  const syncU = (): void => {
    const [W, H] = size();
    const vb = svg.viewBox.baseVal;
    if (!vb.width || !vb.height) return;
    svg.style.setProperty('--u', (1 / Math.min(W / vb.width, H / vb.height)).toFixed(4));
  };

  const target = (): string => {
    if (following === null) return overview();
    const [x, y] = pointOf(following);
    return box(x, y, zoomWidth());
  };

  const go = (duration: number, ease: string): void => {
    live.add(gsap.to(svg, { attr: { viewBox: target() }, duration, ease, overwrite: true, onUpdate: syncU }));
  };

  svg.setAttribute('viewBox', overview());
  syncU();

  return {
    get following() {
      return following;
    },
    follow(n) {
      following = n === following ? null : n;
      onFollow(following);
      settledAt = performance.now() + 1000;
      go(1, 'power3.inOut');
    },
    track() {
      const now = performance.now();
      if (following === null || now < settledAt || now - lastTrack < 100) return;
      lastTrack = now;
      go(0.45, 'power1.out');
    },
    fit() {
      gsap.killTweensOf(svg);
      svg.setAttribute('viewBox', target());
      syncU();
    },
  };
}
