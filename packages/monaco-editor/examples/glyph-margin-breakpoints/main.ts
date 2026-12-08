// glyphMargin: breakpoint dots toggled by clicking the gutter
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = Array.from({ length: 10 }, (_, i) => `step(${i + 1});`).join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 280 }), {
        value: CODE,
        language: 'javascript',
        glyphMargin: true,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const points = new Set<number>();
    const collection = editor.createDecorationsCollection();
    const draw = (): void => {
      collection.set(
        [...points].map((line) => ({
          range: new monaco.Range(line, 1, line, 1),
          options: { glyphMarginClassName: 'gm-dot', glyphMarginHoverMessage: { value: `Breakpoint on line ${line}` } },
        })),
      );
      stage.say(`breakpoints: ${[...points].sort((a, b) => a - b).join(', ') || 'none'}`);
    };
    const toggle = (line: number): void => {
      if (!points.delete(line)) points.add(line);
      draw();
    };
    // A click on the glyph margin reports its line in the mouse target
    stage.own(
      editor.onMouseDown((e) => {
        if (e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN && e.target.position) toggle(e.target.position.lineNumber);
      }),
    );
    draw();

    if (stage.preview) {
      stage.loop(async () => {
        for (const l of [3, 6, 9, 6, 3, 9]) {
          toggle(l);
          await stage.wait(800);
        }
      });
    }
  },
  { hint: 'Click in the narrow strip left of the line numbers.' },
);
