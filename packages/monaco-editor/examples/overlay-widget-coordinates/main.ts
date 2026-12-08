// OverlayWidgetPosition with coordinates: a panel placed by pixels
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = Array.from({ length: 12 }, (_, i) => `const value${i} = ${i};`).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 260 }), {
      value: CODE,
      language: 'javascript',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const node = document.createElement('div');
  node.className = 'oc-chip';
  const at = { top: 30, left: 120 };
  const widget: monaco.editor.IOverlayWidget = {
    getId: () => 'demo.chip',
    getDomNode: () => node,
    // The preference may be an object with pixel coordinates
    getPosition: () => ({ preference: { top: at.top, left: at.left } }),
  };
  editor.addOverlayWidget(widget);
  stage.onDispose(() => editor.removeOverlayWidget(widget));

  const move = (): void => {
    node.textContent = `top ${Math.round(at.top)}, left ${Math.round(at.left)}`;
    editor.layoutOverlayWidget(widget);
    stage.say(`preference: { top: ${Math.round(at.top)}, left: ${Math.round(at.left)} }`);
  };
  const top = stage.slider('top', { min: 0, max: stage.preview ? 120 : 220, step: 1, value: at.top, onInput: (v) => ((at.top = v), move()) });
  const left = stage.slider('left', { min: 0, max: Math.max(100, stage.width - 200), step: 1, value: at.left, onInput: (v) => ((at.left = v), move()) });
  move();

  if (stage.preview) {
    // A slow orbit; stage.frame is the only animation timer examples may use
    stage.frame((t) => {
      at.top = 60 + Math.sin(t / 700) * 45;
      at.left = 80 + Math.cos(t / 900) * 60;
      move();
    });
  }
  void top;
  void left;
});
