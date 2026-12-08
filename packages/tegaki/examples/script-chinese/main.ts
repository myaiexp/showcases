// LXGW WenKai ships only its stroke subset, so text outside it falls through to fallbackFont
import { TegakiEngine } from 'tegaki/core';
import lxgw from 'tegaki/fonts/lxgw-wenkai';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'The Chinese is drawn stroke by stroke; the Cyrillic word has no strokes and is not animated.' });
  const fontSize = stage.preview ? '34px' : '66px';
  for (const fallbackFont of ['serif', 'monospace']) {
    const container = stage.pane({ label: `fallbackFont: '${fallbackFont}'` });
    container.style.fontSize = fontSize;
    stage.own(
      new TegakiEngine(container, {
        text: '你好，世界 Привет',
        font: lxgw,
        fallbackFont,
        time: { mode: 'uncontrolled', loop: true },
      }),
    );
  }
  stage.say("fallbackFont: 'serif' against 'monospace' for characters with no strokes");
  return stage.dispose;
};

export default mount;
