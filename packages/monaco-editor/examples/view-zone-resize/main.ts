// layoutZone: change a view zone's height after it was added
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = Array.from({ length: 8 }, (_, i) => `const line${i + 1} = ${i + 1};`).join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 300 }), {
      value: CODE,
      language: 'javascript',
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const dom = document.createElement('div');
  dom.className = 'vr-zone';
  // The zone object itself is kept: layoutZone re-reads its heightInPx
  const zone: monaco.editor.IViewZone = { afterLineNumber: 3, heightInPx: 40, domNode: dom };
  let id = '';
  editor.changeViewZones((a) => (id = a.addZone(zone)));
  stage.onDispose(() => editor.changeViewZones((a) => a.removeZone(id)));

  const setHeight = (px: number): void => {
    zone.heightInPx = px;
    dom.textContent = `zone: ${Math.round(px)}px`;
    editor.changeViewZones((a) => a.layoutZone(id));
    stage.say(`heightInPx: ${Math.round(px)}`);
  };
  const slider = stage.slider('heightInPx', { min: 10, max: 160, step: 1, value: 40, onInput: setHeight });
  setHeight(40);

  if (stage.preview) {
    stage.frame((t) => setHeight(20 + (Math.sin(t / 600) + 1) * 40));
  }
  void slider;
});
