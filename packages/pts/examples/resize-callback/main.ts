// A player's resize callback: the layout is rebuilt each time the space changes size
import { CanvasSpace, Create, Group, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the width slider: the space is resized, resize() fires and the cells are laid out again.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true, resize: true }));
  const form = space.getForm();
  let cells: Group[] = [];
  let resizes = 0;
  const full = stage.width;

  const layout = (): void => {
    // as many 60 px columns as fit
    cells = Create.gridCells(space.innerBound, Math.max(1, Math.floor(space.width / 60)), 3);
  };
  space.add({
    start: layout,
    resize: () => {
      resizes++;
      layout();
    },
    animate: (time) => {
      cells.forEach((c, i) => {
        const k = 0.5 + 0.5 * Math.sin(time / 700 + i * 0.5);
        form.fill(`hsla(${200 + i * 9},70%,${35 + k * 25}%,0.9)`).stroke('#0e1220', 3).rect(c);
      });
      form.fillOnly('#fff').font(12).text(new Pt(8, 18), `${Math.round(space.width)} x ${Math.round(space.height)}`);
      stage.info(`resize() called ${resizes} times; ${cells.length} cells in ${Math.floor(space.width / 60)} columns`);
    },
  });

  space.bindMouse().bindTouch().play();
  const setWidth = (px: number): void => void (stage.root.style.width = `${px}px`);
  stage.slider('width', { min: 0.3, max: 1, step: 0.01, value: 1, onInput: (v) => setWidth(full * v), format: (v) => `${Math.round(v * 100)}%` });
  // cards: slide the width back and forth by themselves
  if (stage.preview) stage.every(80, (i) => setWidth(full * (0.65 + 0.35 * Math.cos(i / 14))));
  stage.say('resize: true in setup(), player.resize( size )');
  return stage.dispose;
};

export default mount;
