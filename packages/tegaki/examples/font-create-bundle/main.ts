// createBundle(parts) rebuilds a bundle from Italianno's own fields
import { createBundle, TegakiEngine } from 'tegaki/core';
import italianno from 'tegaki/fonts/italianno';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '40px' : '82px';

  // The parts a CDN user would fetch, here taken from the built-in bundle.
  const rebuilt = createBundle({
    family: 'Rebuilt Italianno',
    fullFamily: italianno.fullFamily,
    fontUrl: italianno.fontUrl,
    fullFontUrl: italianno.fullFontUrl,
    glyphData: italianno.glyphData,
    lineCap: italianno.lineCap,
    unitsPerEm: italianno.unitsPerEm,
    ascender: italianno.ascender,
    descender: italianno.descender,
  });

  for (const [label, font] of [
    ['import italianno from "tegaki/fonts/italianno"', italianno],
    ['createBundle({ family, fontUrl, glyphData, ... })', rebuilt],
  ] as const) {
    const container = stage.pane({ label });
    container.style.fontSize = fontSize;
    stage.own(new TegakiEngine(container, { text: 'Same strokes', font, time: { mode: 'uncontrolled', loop: true } }));
  }

  stage.info(
    [
      `built-in: glyphData ${Object.keys(italianno.glyphData).length} chars, glyphDataById ${Object.keys(italianno.glyphDataById).length} ids`,
      `rebuilt:  glyphData ${Object.keys(rebuilt.glyphData).length} chars, glyphDataById ${rebuilt.glyphDataById ? 'present' : 'absent'}`,
    ].join('\n'),
  );
  stage.say('createBundle keeps what you pass it: no glyphDataById, so no shaping');
  return stage.dispose;
};

export default mount;
