// onKeyDown / onKeyUp: key codes as Monaco names them
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), {
        value: 'press keys while this editor has the focus',
        language: 'plaintext',
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const log: string[] = [];
    const note = (phase: string, e: monaco.IKeyboardEvent): void => {
      const mods = [e.ctrlKey && 'Ctrl', e.shiftKey && 'Shift', e.altKey && 'Alt', e.metaKey && 'Meta'].filter(Boolean).join('+');
      log.push(`${phase} ${monaco.KeyCode[e.keyCode]}${mods ? ` with ${mods}` : ''}`);
      stage.info(log.slice(-8).join('\n'));
      stage.say(`${phase}: ${monaco.KeyCode[e.keyCode]}`);
    };
    stage.own(editor.onKeyDown((e) => note('down', e)));
    stage.own(editor.onKeyUp((e) => note('up  ', e)));

    if (stage.preview) {
      // A card has no keyboard: the loop sends keydown events to the editor's input
      stage.loop(async () => {
        const input = editor.getDomNode()!.querySelector('textarea');
        for (const [key, code, keyCode] of [['a', 'KeyA', 65], ['b', 'KeyB', 66], ['Enter', 'Enter', 13], ['ArrowUp', 'ArrowUp', 38]] as const) {
          input?.dispatchEvent(new KeyboardEvent('keydown', { key, code, keyCode, bubbles: true, cancelable: true }));
          await stage.wait(300);
          input?.dispatchEvent(new KeyboardEvent('keyup', { key, code, keyCode, bubbles: true, cancelable: true }));
          await stage.wait(700);
        }
      });
    }
  },
  { hint: 'Click into the editor and press keys, with Ctrl or Shift held too.' },
);
