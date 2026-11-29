// layoutTextInPath + cm.svg: one <text> per fragment, placed with a transform
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { INTER, loadInter } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Visualization and generative art are both driven by data. ';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  await loadInter();
  const { width, height } = stage;
  const holder = stage.show(document.createElement('div'));
  holder.style.cssText = `width:${width}px;height:${height}px`;

  stage.loop((t) => {
    const rx = width * (0.4 + 0.07 * Math.sin(t * 1.1));
    const ry = height * (0.36 + 0.08 * Math.cos(t * 0.8));
    const layout = cm.layoutTextInPath({
      text: TEXT,
      path: cm.pathEllipse(width / 2, height / 2, rx, ry),
      fontSize: stage.preview ? 9 : 14,
      fontFamily: INTER,
    });
    holder.replaceChildren(cm.svg`<svg ${{ width, height, viewBox: `0 0 ${width} ${height}` }}>
      <path ${{ d: layout.path, fill: '#0f2630', stroke: '#4cc9f0', stroke_width: 1.5 }}/>
      <text ${{
        data: layout.texts,
        text_anchor: 'middle',
        dominant_baseline: 'central',
        font_size: `${layout.fontSize}px`,
        font_family: layout.fontFamily,
        fill: '#d7f6ff',
        transform: (d: cm.TextFragment) => `translate(${d.x}, ${d.y}) rotate(${d.angle})`,
        textContent: (d: cm.TextFragment) => d.text,
      }}/>
    </svg>`);
  }, stage.preview ? 12 : 30);

  return stage.dispose;
};

export default mount;
