// lineHeight: the distance between lines of text in the shape, swept live
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Hello, Charming Pretext! I love generative art! ';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  await loadInter();
  const { width, height } = stage;
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;
  const fontSize = stage.preview ? 9 : 13;

  let manual: number | null = null;
  slider(stage, 'lineHeight', fontSize, fontSize * 3, 1, fontSize * 1.5, (v) => (manual = v), (v) => `${v}px`);

  stage.loop((t) => {
    const lineHeight = Math.round(manual ?? fontSize * (1.1 + 1.3 * (0.5 + 0.5 * Math.sin(t * 0.8))));
    stage.say(`lineHeight: ${lineHeight}`);
    const layout = cm.layoutTextInPath({
      text: TEXT,
      path: cm.pathCircle(width / 2, height / 2, Math.min(width, height) * 0.47),
      fontSize,
      fontFamily: INTER,
      lineHeight,
    });
    holder.replaceChildren(cm.svg`<svg ${{ width, height, viewBox: `0 0 ${width} ${height}` }}>
      <path ${{ d: layout.path, fill: 'none', stroke: '#3a4150' }}/>
      <text ${{
        data: layout.texts,
        text_anchor: 'middle',
        dominant_baseline: 'central',
        font_size: `${layout.fontSize}px`,
        font_family: layout.fontFamily,
        fill: '#ffd166',
        transform: (d: cm.TextFragment) => `translate(${d.x}, ${d.y})`,
        textContent: (d: cm.TextFragment) => d.text,
      }}/>
    </svg>`);
  }, stage.preview ? 12 : 30);

  return stage.dispose;
};

export default mount;
