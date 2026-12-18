// Export SVG: profiled lines are outlined into filled paths first (SVG export drops stroke profiles)
import paper from 'paper';
import type { Stage } from '../../shared/stage.ts';
import { NOTE_H, NOTE_W } from './data.ts';
import type { Plate } from './plate.ts';
import { engrave } from './rosette.ts';

/** Lines outlined per step: each outline is a boolean-heavy call. */
const PER_STEP = 1;

/**
 * Copies the plate, outlines every line that has a stroke profile into a filled path, and hands the SVG
 * string to `done`; a throw anywhere calls `fail` instead. Runs in steps on the stage's timer so the
 * button can show "Preparing" meanwhile. The caller offers the result as a link: the steps outlast the click.
 */
export function exportNote(stage: Stage, plate: Plate, done: (svg: string) => void, fail: () => void): void {
  let sheet: paper.Group | null = null;
  let queue: paper.Path[] = [];
  const abort = (err: unknown): void => {
    console.error(err);
    sheet?.remove();
    fail();
  };
  const step = (): void => {
    try {
      if (!sheet) return;
      for (let i = 0; i < PER_STEP; i++) {
        const line = queue.shift();
        if (!line) break;
        const area = line.outline({ insert: false });
        area.fillColor = line.strokeColor;
        area.strokeColor = null;
        line.replaceWith(area);
      }
      if (queue.length) {
        stage.after(10, step);
        return;
      }
      const svg = sheet.exportSVG({ asString: true, bounds: new paper.Rectangle(0, 0, NOTE_W, NOTE_H) }) as string;
      sheet.remove();
      done(svg);
    } catch (err) {
      abort(err);
    }
  };
  try {
    sheet = new paper.Group({ insert: false, children: [plate.back.clone({ insert: false }), plate.big.parent!.clone({ insert: false }), plate.small.parent!.clone({ insert: false })] });
    // Hero lines the engraver has not reached yet get their profile on the copy, so the file is complete.
    const swell = plate.state.swell;
    const lines = sheet.getItems({ class: paper.Path }) as paper.Path[];
    for (const p of lines) if ((p.data as { hero?: boolean }).hero && !p.strokeProfile?.length && swell > 0.02) engrave(p, swell);
    queue = lines.filter((p) => p.strokeProfile?.length);
    stage.after(10, step);
  } catch (err) {
    abort(err);
  }
}
