// IGlyphMarginWidget: DOM nodes (not just CSS) in the glyph margin
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = ['const a = parse(input);', 'const b = a / 0;', 'save(b);', 'const unused = 1;', 'done();'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 240 }), {
        value: CODE,
        language: 'javascript',
        glyphMargin: true,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    const make = (id: string, line: number, lane: monaco.editor.GlyphMarginLane, label: string, cls: string): monaco.editor.IGlyphMarginWidget => {
      const node = document.createElement('div');
      node.className = `gw-icon ${cls}`;
      node.textContent = label;
      node.title = `${id} on line ${line}`;
      return {
        getId: () => id,
        getDomNode: () => node,
        // lane picks the left or right strip of the margin; range says which lines
        getPosition: () => ({ lane, zIndex: 10, range: { startLineNumber: line, startColumn: 1, endLineNumber: line, endColumn: 1 } }),
      };
    };
    const L = monaco.editor.GlyphMarginLane;
    const widgets = [make('demo.warning', 2, L.Left, '!', 'gw-warn'), make('demo.info', 2, L.Right, 'i', 'gw-info'), make('demo.error', 4, L.Left, '×', 'gw-error')];
    widgets.forEach((w) => editor.addGlyphMarginWidget(w));
    stage.onDispose(() => widgets.forEach((w) => editor.removeGlyphMarginWidget(w)));
    stage.say('addGlyphMarginWidget: lanes Left and Right');

    if (stage.preview) {
      stage.loop(async () => {
        await stage.wait(1500);
        widgets.forEach((w) => editor.removeGlyphMarginWidget(w));
        stage.say('removeGlyphMarginWidget');
        await stage.wait(1000);
        widgets.forEach((w) => editor.addGlyphMarginWidget(w));
        stage.say('addGlyphMarginWidget: lanes Left and Right');
      });
    }
  },
  { hint: 'Hover the icons in the gutter for their titles.' },
);
