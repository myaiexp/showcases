// DOM for the playback-controls example: stage, readout and the control bar
import type { Timeline } from 'animejs';
import { button, controlRow, slider } from '../../shared/controls.ts';

export const buildStage = (el: HTMLElement): {
  dots: [HTMLElement, HTMLElement, HTMLElement];
  readout: { update(time: number, speed: number, backwards: boolean, paused: boolean): void };
} => {
  const stage = document.createElement('div');
  stage.className = 'stage';
  const dots: HTMLElement[] = [];
  for (let i = 0; i < 3; i++) {
    const track = document.createElement('div');
    track.className = 'track';
    const dot = document.createElement('div');
    dot.className = 'dot';
    track.append(dot);
    stage.append(track);
    dots.push(dot);
  }
  const text = document.createElement('pre');
  text.className = 'readout';
  stage.append(text);
  el.append(stage);
  return {
    dots: dots as [HTMLElement, HTMLElement, HTMLElement],
    readout: {
      update(time, speed, backwards, paused) {
        text.textContent =
          `currentTime ${String(Math.round(time)).padStart(5)}  speed ${speed.toFixed(1)}\n` +
          `backwards ${backwards}  paused ${paused}`;
      },
    },
  };
};

export const buildControls = (el: HTMLElement, tl: Timeline): void => {
  const row = controlRow(el);
  button(row, 'Play', () => void tl.play());
  button(row, 'Pause', () => void tl.pause());
  button(row, 'Resume', () => void tl.resume());
  button(row, 'Reverse', () => void tl.reverse());
  button(row, 'Alternate', () => void tl.alternate());
  button(row, 'Restart', () => void tl.restart());
  slider(row, 'speed', { min: 0, max: 4, step: 0.1, value: 1 }, (v) => (tl.speed = v));
  slider(row, 'seek', { min: 0, max: 1500, step: 10, value: 0 }, (v) => void tl.seek(v));
};
