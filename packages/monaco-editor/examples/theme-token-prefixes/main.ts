// A rule for 'string' also colours 'string.escape'; a longer rule wins for its own tokens
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SAMPLE = `// Escapes inside strings
String a = "tab\\there";
String b = "line\\nbreak";
String c = "plain text";
/** Doc comment */
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: SAMPLE,
        language: 'java',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );

    const base = [
      { token: 'string', foreground: 'a5e075' },
      { token: 'comment', foreground: '7f8aa3' },
    ];
    // Token names are dotted: 'string.escape' is more specific than 'string'
    const define = (override: boolean): void => {
      monaco.editor.defineTheme('prefix', {
        base: 'vs-dark',
        inherit: false,
        rules: override ? [...base, { token: 'string.escape', foreground: 'ff6fa8', fontStyle: 'bold' }, { token: 'comment.doc', foreground: 'ffd479' }] : base,
        colors: {},
      });
      monaco.editor.setTheme('prefix');
      stage.say(override ? "+ rules for 'string.escape' and 'comment.doc'" : "rules: 'string', 'comment' only");
    };
    define(false);

    stage.toggle("add 'string.escape' and 'comment.doc' rules", { checked: false, onChange: define });

    if (stage.preview) {
      let on = false;
      stage.loop(async () => {
        on = !on;
        define(on);
        editor.setScrollTop(0);
        await stage.wait(1800);
      });
    }
  },
  { frame: true },
);
