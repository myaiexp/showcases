// Race Replay: a marathon broadcast replay; eight runners on CustomEase pace curves share one master timeline
import { gsap } from 'gsap';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createBoard } from './board.ts';
import { createCamera } from './camera.ts';
import { drawCity } from './city.ts';
import { drawCourse } from './course.ts';
import { clock, distAt, MARATHON_KM, standings } from './data.ts';
import { svgEl } from './geom.ts';
import { createRace, type Race } from './race.ts';
import { createTransport } from './transport.ts';
import './style.css';
import './map.css';
import './board.css';
import './transport.css';

const HEADER = `
  <div class="brand"><b>Sirka <span>City </span>Marathon</b><small>Elite men · race replay</small></div>
  <div class="live"><i></i>Replay</div>
  <div class="read"><span class="km"></span><span class="clock">0:00:00</span></div>`;

const PREVIEW_SPEED = 420;

const mount: Mount = (el, { preview, signal }) => {
  const root = document.createElement('div');
  root.className = preview ? 'rr is-preview' : 'rr';
  root.innerHTML = `<div class="hdr">${HEADER}</div><div class="main"><div class="mapwrap"></div></div>`;
  el.append(root);
  const hdr = root.querySelector<HTMLElement>('.hdr')!;
  const main = root.querySelector<HTMLElement>('.main')!;
  const mapwrap = root.querySelector<HTMLElement>('.mapwrap')!;
  const clockEl = root.querySelector<HTMLElement>('.clock')!;
  const kmEl = root.querySelector<HTMLElement>('.km')!;

  // The map: city, course and the runners' layer, all in one SVG whose viewBox is the camera
  const svg = svgEl('svg', { class: 'map', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': 'City map with the marathon course' }, mapwrap);
  drawCity(svgEl('g', {}, svg));
  const course = drawCourse(svgEl('g', {}, svg));
  const layer = svgEl('g', { class: 'runners' }, svg);

  // Per-input tweens (speed, jumps, camera moves, re-rank Flips) stay outside the context and go through live
  const live = createLive();
  const ctx = gsap.context(() => {}, el);
  let race!: Race;
  ctx.add(() => {
    race = createRace(layer, course, preview);
  });
  const { master, runners } = race;
  const runnerOf = (n: number) => runners.find((r) => r.n === n)!;

  const board = createBoard(runners, live, (n) => camera.follow(n));
  main.append(board.el);

  const pill = document.createElement('div');
  pill.className = 'pill';
  mapwrap.append(pill);

  const camera = createCamera({
    svg,
    live,
    pointOf: (n) => course.pointAt(distAt(runnerOf(n), master.time())),
    onFollow(n) {
      root.classList.toggle('is-following', n !== null);
      board.setFollowed(n);
      race.markers.forEach((g, k) => g.classList.toggle('is-followed', k === n));
      const r = n === null ? null : runnerOf(n);
      pill.textContent = r ? `Following ${r.n} · ${r.name} ${r.code}` : '';
    },
  });

  let transport: ReturnType<typeof createTransport> | null = null;
  let overview: HTMLButtonElement | null = null;
  if (preview) {
    master.timeScale(PREVIEW_SPEED);
    master.play();
  } else {
    master.play();
    transport = createTransport({ master, labels: race.labels, live, ctx });
    root.append(transport.el);
    overview = document.createElement('button');
    overview.type = 'button';
    overview.className = 'ov';
    overview.textContent = 'Overview';
    overview.addEventListener('click', () => camera.follow(null));
    hdr.append(overview);
  }

  // The scoreboard and camera chase a few times a second; one pending timer lands the last state when scrubbing stops
  let lastBoard = 0;
  let flush: number | undefined;
  const refresh = (): void => {
    flush = undefined;
    lastBoard = performance.now();
    board.update(master.time());
    camera.track();
  };
  let shownSecond = -1;
  // GSAP runs a callback with its animation's context active; ignore() keeps what it starts out of ctx.data
  master.eventCallback('onUpdate', () => ctx.ignore(() => {
    const t = master.time();
    if (Math.floor(t) !== shownSecond) {
      shownSecond = Math.floor(t);
      clockEl.textContent = clock(t);
      const lead = standings(runners, t)[0]!;
      kmEl.textContent = `${Math.min(MARATHON_KM, distAt(lead, t) * MARATHON_KM).toFixed(1)} km`;
    }
    race.drawTrail(t);
    transport?.sync();
    camera.track();
    if (performance.now() - lastBoard > 250) refresh();
    else if (flush === undefined) flush = window.setTimeout(refresh, 280);
  }));
  master.eventCallback('onComplete', () => transport?.ended());
  refresh();
  transport?.sync();

  const ro = new ResizeObserver(() => {
    root.classList.toggle('is-narrow', el.clientWidth < 540);
    camera.fit();
    transport?.layout();
  });
  ro.observe(el);

  if (!preview) {
    const on = (t: EventTarget, type: string, fn: (e: Event) => void): void => t.addEventListener(type, fn, { signal });
    // The piece takes the keys while it has focus; a click or tap anywhere in it focuses it
    el.tabIndex = 0;
    el.style.outline = 'none';
    on(el, 'pointerdown', () => el.focus({ preventScroll: true }));
    on(svg, 'click', (e) => {
      const g = (e.target as Element).closest<SVGGElement>('.runner');
      if (g) camera.follow(Number(g.dataset.n));
    });
    on(el, 'keydown', (e) => {
      const k = e as KeyboardEvent;
      if (k.metaKey || k.ctrlKey || k.altKey) return;
      const onButton = k.target instanceof Element && k.target.closest('button');
      if (k.key === ' ') {
        if (onButton) return;
        transport?.toggle();
      } else if (k.key === 'ArrowRight') transport?.step(1);
      else if (k.key === 'ArrowLeft') transport?.step(-1);
      else if (/^[1-8]$/.test(k.key)) camera.follow(Number(k.key));
      else if (k.key === '0') camera.follow(null);
      else return;
      k.preventDefault();
    });
  }

  return () => {
    if (flush !== undefined) window.clearTimeout(flush);
    master.eventCallback('onUpdate', null);
    live.kill();
    ctx.revert();
    ro.disconnect();
    board.destroy();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    root.remove();
  };
};

export default mount;
