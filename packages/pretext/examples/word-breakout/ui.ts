// Word Breakout HUD (score, level, balls, pause and restart) and pointer / key input
import type { Game } from './game.ts';

export type Hud = { update(g: Game, paused: boolean): void; el: HTMLElement };

export function buildHud(root: HTMLElement, buttons: { pause(): void; restart(): void } | null): Hud {
  const bar = document.createElement('div');
  bar.className = 'wb-hud';
  const score = document.createElement('span');
  const level = document.createElement('span');
  const balls = document.createElement('span');
  balls.className = 'wb-balls';
  bar.append(score, level, balls);
  let pause: HTMLButtonElement | null = null;
  if (buttons) {
    const mk = (label: string, fn: () => void): HTMLButtonElement => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', fn);
      return b;
    };
    pause = mk('Pause', buttons.pause);
    bar.append(pause, mk('Restart', buttons.restart));
  }
  root.append(bar);
  let last = '';
  return {
    el: bar,
    update(g, paused) {
      const key = `${g.score}|${g.level}|${g.balls}|${paused}`;
      if (key === last) return;
      last = key;
      score.textContent = `Score ${String(g.score).padStart(5, '0')}`;
      level.textContent = `Level ${g.level}`;
      balls.textContent = '●'.repeat(g.balls) + '○'.repeat(Math.max(0, 3 - g.balls));
      if (pause) pause.textContent = paused ? 'Resume' : 'Pause';
    },
  };
}

/** Drag anywhere moves the paddle relatively; a tap launches. Returns the detacher. */
export function attachInput(root: HTMLElement, canvas: HTMLElement, g: Game, onPause: () => void, onChange: () => void): () => void {
  let drag: { id: number; x0: number; p0: number; moved: boolean } | null = null;
  const down = (e: PointerEvent): void => {
    root.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x0: e.clientX, p0: g.paddle.x, moved: false };
  };
  const move = (e: PointerEvent): void => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (Math.abs(dx) > 6) drag.moved = true;
    g.setPaddle(drag.p0 + dx);
    onChange();
  };
  const up = (e: PointerEvent): void => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) g.launch();
    drag = null;
    onChange();
  };
  const keyDown = (e: KeyboardEvent): void => {
    const onButton = e.target instanceof HTMLButtonElement;
    if ((e.key === ' ' || e.key === 'p' || e.key === 'P') && onButton) return;
    if (e.key === 'ArrowLeft') g.dir = -1;
    else if (e.key === 'ArrowRight') g.dir = 1;
    else if (e.key === ' ') g.launch();
    else if (e.key === 'p' || e.key === 'P') onPause();
    else return;
    e.preventDefault();
    onChange();
  };
  const keyUp = (e: KeyboardEvent): void => {
    if ((e.key === 'ArrowLeft' && g.dir < 0) || (e.key === 'ArrowRight' && g.dir > 0)) g.dir = 0;
  };
  const release = (): void => {
    g.dir = 0;
  };
  root.addEventListener('focusout', release);
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  root.addEventListener('keydown', keyDown);
  root.addEventListener('keyup', keyUp);
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
    root.removeEventListener('keydown', keyDown);
    root.removeEventListener('keyup', keyUp);
    root.removeEventListener('focusout', release);
  };
}
