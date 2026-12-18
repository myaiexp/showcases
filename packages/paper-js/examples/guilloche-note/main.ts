// Guilloché note: an invented banknote engraved in code: rosettes, band, hatched numerals, microtext
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';
import { installDrag } from './drag.ts';
import { exportNote } from './export.ts';
import { createNote } from './note.ts';
import { createPanel, type Panel } from './panel.ts';
import { playPreview } from './script.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);

  const note = createNote(stage, scope);
  const { state } = note.plate;
  let panel: Panel | null = null;
  if (!stage.preview) {
    stage.canvas.style.cursor = 'grab';
    stage.canvas.style.touchAction = 'none'; // a drag on the note turns a rosette, it does not scroll the page
    stage.frame.addEventListener('pointerdown', note.activity);
    installDrag(note.plate, () => panel?.reset());
    panel = createPanel(stage, state, {
      input: (key, value) => {
        state[key] = value;
        panel?.reset();
        note.draft();
      },
      change: (key, value) => {
        state[key] = value;
        panel?.reset();
        note.rebuild('full');
      },
      ink: (i) => {
        panel?.reset();
        note.setInk(i);
      },
      denom: (i) => {
        panel?.reset();
        note.setDenom(i);
      },
      save: () => {
        panel?.setSaving(true);
        // The steps outlast the click, so the result is offered as a link for the next tap.
        exportNote(
          stage,
          note.plate,
          (svg) => {
            panel?.setSaving(false);
            panel?.offer(svg);
          },
          () => panel?.setSaving(false),
        );
      },
    });
  }
  stage.onResize(({ width, height }) => note.layout(panel?.place(width, height) ?? { right: 0, bottom: 0 }));
  // Lettering is measured with the canvas: it waits for the faces, then the panel may have changed height.
  void loadFonts().then(() => {
    if (stage.disposed) return;
    stage.run(() => {
      note.fontsReady();
      note.layout(panel?.place(stage.width, stage.height) ?? { right: 0, bottom: 0 });
    });
  });
  if (stage.preview) playPreview(stage, scope, note);
  return stage.dispose;
};

export default mount;
