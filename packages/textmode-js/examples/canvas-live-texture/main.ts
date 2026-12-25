// Live canvas texture: createTexture() reads a 2D canvas that is repainted every frame
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { animatedCanvas } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The canvas is plain 2D drawing; textmode.js re-reads it every frame.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  // The source canvas lives outside textmode.js: only the texture made from it is owned by t.
  const art = animatedCanvas({ width: 200, height: 120 });
  const texture = t.createTexture(art.canvas);
  texture.characters(' .:-=+*#%@');

  t.draw(() => {
    art.paint(t.secs);
    t.background(0);
    // texture.width/height are the cell size that fits the grid, so this is the default fitted draw.
    t.image(texture, texture.width, texture.height);
  });

  return stage.dispose;
};

export default mount;
