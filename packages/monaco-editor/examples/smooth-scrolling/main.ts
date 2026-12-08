// smoothScrolling: animated jumps instead of instant ones
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = Array.from({ length: 120 }, (_, i) => `line ${i + 1}: ${'abcdefghij'.slice(0, (i % 9) + 1)}`).join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: CODE,
        language: 'plaintext',
        smoothScrolling: true,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    stage.say('smoothScrolling: true');

    stage.toggle('smoothScrolling', {
      checked: true,
      onChange: (on) => {
        editor.updateOptions({ smoothScrolling: on });
        stage.say(`smoothScrolling: ${on}`);
      },
    });
    // Revealing a far-away line scrolls there with or without animation
    stage.button('Go to line 100', { onClick: () => editor.revealLineNearTop(100) });
    stage.button('Go to line 1', { onClick: () => editor.revealLineNearTop(1) });

    if (stage.preview) {
      stage.loop(async () => {
        editor.updateOptions({ smoothScrolling: true });
        stage.say('smoothScrolling: true');
        editor.revealLineNearTop(100);
        await stage.wait(1800);
        editor.revealLineNearTop(1);
        await stage.wait(1800);
        editor.updateOptions({ smoothScrolling: false });
        stage.say('smoothScrolling: false');
        editor.revealLineNearTop(100);
        await stage.wait(1500);
        editor.revealLineNearTop(1);
        await stage.wait(1500);
      });
    }
  },
  { hint: 'Compare the two buttons with smoothScrolling on and off.' },
);
