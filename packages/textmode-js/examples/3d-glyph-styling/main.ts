// Styled 3D meshes: char, charColor, cellColor and charRotation decide how a mesh is expressed in cells
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The mesh gives positions; the textmode state gives every cell its glyph and colours.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let glyph = '#';
  let ink = '#78dcff';
  let paper = '#04081c';
  let rotation = 0;
  stage.select('char', { options: [...'#@*+/|%X'].map((g) => ({ value: g, label: g })), value: glyph, onChange: (v) => (glyph = v) });
  stage.color('charColor', { value: ink, onInput: (v) => (ink = v) });
  stage.color('cellColor', { value: paper, onInput: (v) => (paper = v) });
  stage.slider('charRotation', { min: 0, max: 360, step: 15, value: 0, onInput: (v) => (rotation = v) });

  t.draw(() => {
    t.background(0);
    if (stage.preview) {
      glyph = '#@*+/|%X'[Math.floor(t.secs * 1.5) % 8]!;
      rotation = (Math.floor(t.secs * 1.5) % 8) * 45;
      ink = Math.floor(t.secs) % 2 ? '#ffb070' : '#78dcff';
    }
    t.ambientLight(70);
    t.pointLight(255, 255, 255, 20, -20, 40);
    t.rotateX(t.frameCount * 0.8);
    t.rotateY(t.frameCount * 1.2);
    t.char(glyph);
    t.charColor(ink);
    t.cellColor(paper);
    // charRotation turns each glyph in place, independent of the mesh's rotation.
    t.charRotation(rotation);
    t.box(t.grid!.rows * 0.5);
  });

  return stage.dispose;
};

export default mount;
