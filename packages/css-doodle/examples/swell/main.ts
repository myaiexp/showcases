// Swell: an op-art poster, a grid of discs, bars or chevrons that bulge and twist around the pointer
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { Mount } from '@/types.ts';
import { INKS, PLATES, fieldCode, ghostPath, layout, nextOf, seriesLine, type Ink, type Layout, type Plate } from './poster.ts';
import { createBand } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  let plate: Plate = 'discs';
  let ink: Ink = INKS[0]!;
  let dirty = false;
  let shown = '';
  let lay: Layout = layout(stage.width, stage.height, stage.preview);

  const band = createBand(
    stage.root,
    stage.preview,
    {
      plate: (p) => {
        plate = p;
        dirty = true;
        band.setPlate(p);
      },
      ink: (i) => {
        ink = i;
        dirty = true;
        band.setInk(i);
      },
    },
    stage.signal,
  );
  const ruled = document.createElement('div');
  ruled.className = 'sw-frame';
  stage.root.append(ruled);
  const frame = document.createElement('div');
  frame.className = 'sw-field';
  stage.root.append(frame);
  const field = stage.doodle(fieldCode(plate, ink, lay.cols, lay.rows), { parent: frame });
  // Cells swell and are pulled past their own cell; the frame's inset gives them room, so never clip at the field.
  field.style.overflow = 'visible';
  field.style.contain = 'none'; // the host's own paint containment would clip them
  shown = `${plate}/${ink.id}/${lay.cols}x${lay.rows}`;

  const place = (w: number, h: number): void => {
    lay = layout(w, h, stage.preview);
    Object.assign(ruled.style, {
      left: `${lay.frameLeft}px`,
      top: `${lay.frameTop}px`,
      width: `${lay.frameW}px`,
      height: `${lay.frameH}px`,
    });
    Object.assign(frame.style, {
      left: `${lay.left}px`,
      top: `${lay.top}px`,
      width: `${lay.fieldW}px`,
      height: `${lay.fieldH}px`,
    });
    band.resize(w);
    band.setMeta(seriesLine(plate, lay.cols, lay.rows).split(' / ').slice(1).join(' / '));
    dirty = true;
  };
  band.setPlate(plate);
  band.setInk(ink);
  place(stage.width, stage.height);

  // Recompile at most once a frame, and only when the code would change.
  stage.frame(() => {
    if (!dirty) return;
    dirty = false;
    band.setMeta(seriesLine(plate, lay.cols, lay.rows).split(' / ').slice(1).join(' / '));
    const key = `${plate}/${ink.id}/${lay.cols}x${lay.rows}`;
    if (key === shown) return;
    shown = key;
    stage.setCode(field, fieldCode(plate, ink, lay.cols, lay.rows));
  });
  stage.onResize(place);
  stage.ghost(field, ghostPath);

  if (stage.preview) {
    stage.every(5200, () => {
      plate = nextOf(PLATES, plate);
      if (plate === 'discs') ink = nextOf(INKS, ink);
      band.setInk(ink);
      dirty = true;
    });
  }

  return stage.dispose;
};

export default mount;
