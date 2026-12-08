// textToSvg(text, bundle, options): the SVG string with no engine, canvas or DOM to lay out in
import { glowPlugin, taperPlugin, textToSvg, type TextToSvgMode } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No TegakiEngine exists in this example. The string comes straight from the bundle and the options.' });
  const holder = stage.pane();
  holder.style.cssText += ';display:flex;align-items:center;justify-content:center;padding:10px';
  const img = document.createElement('img');
  img.style.cssText = 'max-width:100%;max-height:340px';
  holder.append(img);

  const state = { text: 'No DOM needed', mode: 'loop' as TextToSvgMode, fancy: true };
  let url: string | null = null;
  function render(): void {
    const svg = textToSvg(state.text, caveat, {
      fontSize: stage.preview ? 44 : 90,
      color: '#f2ead7',
      mode: state.mode,
      plugins: state.fancy ? [taperPlugin(), glowPlugin({ radius: 0.1, color: '#27d3ff' })] : [],
    });
    const next = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.src = next;
    if (url) URL.revokeObjectURL(url);
    url = next;
    stage.info(`${svg.length} characters\n${svg.slice(0, 280)}…`);
  }
  stage.onDispose(() => url && URL.revokeObjectURL(url));
  render();

  stage.text('text', { value: state.text, onChange: (v) => ((state.text = v || ' '), render()) });
  stage.select<TextToSvgMode>('mode', { options: (['loop', 'once', 'static'] as const).map((value) => ({ value, label: value })), onChange: (v) => ((state.mode = v), render()) });
  stage.toggle('taper + glow', { checked: state.fancy, onChange: (v) => ((state.fancy = v), render()) });
  if (stage.preview) {
    const words = ['No DOM needed', 'just a string', 'textToSvg'];
    stage.every(3000, (i) => ((state.text = words[(i + 1) % 3]!), render()));
  }

  stage.say("textToSvg(text, caveat, { mode: 'loop', plugins })");
  return stage.dispose;
};

export default mount;
