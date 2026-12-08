// cursorStyle, cursorBlinking and cursorSmoothCaretAnimation: how the caret looks
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const caret = "look at me";', 'let moves = [1, 2, 3];', 'function jump() {', '  return moves.length;', '}'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: CODE,
        language: 'javascript',
        cursorStyle: 'block',
        cursorBlinking: 'blink',
        cursorSmoothCaretAnimation: 'on',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    editor.setPosition({ lineNumber: 1, column: 7 });

    type Style = 'line' | 'block' | 'underline' | 'line-thin' | 'block-outline' | 'underline-thin';
    const styles: Style[] = ['line', 'block', 'underline', 'line-thin', 'block-outline', 'underline-thin'];
    const blinks = ['blink', 'smooth', 'phase', 'expand', 'solid'] as const;
    const state = { style: 'block' as Style, blink: 'blink' as (typeof blinks)[number], smooth: true, width: 2 };
    const apply = (): void => {
      editor.updateOptions({
        cursorStyle: state.style,
        cursorBlinking: state.blink,
        cursorSmoothCaretAnimation: state.smooth ? 'on' : 'off',
        cursorWidth: state.width,
      });
      stage.say(`cursorStyle: '${state.style}', cursorBlinking: '${state.blink}'`);
    };
    stage.select<Style>('cursorStyle', { options: styles.map((v) => ({ value: v, label: v })), value: state.style, onChange: (v) => ((state.style = v), apply()) });
    stage.select('cursorBlinking', { options: blinks.map((v) => ({ value: v, label: v })), value: state.blink, onChange: (v) => ((state.blink = v), apply()) });
    stage.toggle('cursorSmoothCaretAnimation', { checked: true, onChange: (v) => ((state.smooth = v), apply()) });
    stage.slider('cursorWidth', { min: 1, max: 6, step: 1, value: 2, onInput: (v) => ((state.width = v), apply()) });
    apply();

    if (stage.preview) {
      // An unfocused editor hides its caret, so the card shows each style on a selection-free caret by moving it
      stage.loop(async () => {
        for (const s of styles) {
          state.style = s;
          apply();
          for (const [l, c] of [[1, 7], [2, 5], [4, 10]] as const) {
            editor.setPosition({ lineNumber: l, column: c });
            await stage.wait(500);
          }
        }
      });
    }
  },
  { hint: 'Click into the editor: only a focused editor draws its caret.' },
);
