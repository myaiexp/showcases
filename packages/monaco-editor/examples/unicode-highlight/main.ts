// unicodeHighlight: ambiguous, invisible and non-ASCII characters boxed
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

// The "а" in "pаssword" is Cyrillic; there is a zero-width space after "ad" and an en dash
const CODE = ['const pаssword = "secret";', 'const ad​min = true;', 'const range = 1 – 5;', 'const café = "ok";'].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      unicodeHighlight: { ambiguousCharacters: true, invisibleCharacters: true, nonBasicASCII: false },
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  const u = { ambiguousCharacters: true, invisibleCharacters: true, nonBasicASCII: false };
  const apply = (): void => {
    editor.updateOptions({ unicodeHighlight: { ...u } });
    stage.say(`ambiguous: ${u.ambiguousCharacters}, invisible: ${u.invisibleCharacters}, nonBasicASCII: ${u.nonBasicASCII}`);
  };
  const t = [
    stage.toggle('ambiguousCharacters', { checked: true, onChange: (v) => ((u.ambiguousCharacters = v), apply()) }),
    stage.toggle('invisibleCharacters', { checked: true, onChange: (v) => ((u.invisibleCharacters = v), apply()) }),
    stage.toggle('nonBasicASCII', { checked: false, onChange: (v) => ((u.nonBasicASCII = v), apply()) }),
  ];
  apply();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [a, i, n] of [[true, true, false], [false, true, false], [true, false, false], [false, false, true], [false, false, false]]) {
        Object.assign(u, { ambiguousCharacters: a, invisibleCharacters: i, nonBasicASCII: n });
        t.forEach((x, k) => x?.set([a, i, n][k]!));
        apply();
        await stage.wait(1500);
      }
    });
  }
});
