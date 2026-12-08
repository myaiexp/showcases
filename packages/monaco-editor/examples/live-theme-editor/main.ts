// A live theme editor: colour inputs redefine the theme as you drag
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SAMPLE = `// Pick colours below
int base = 16;
String scale(int value) {
  String label = "scaled";
  return label + ": " + value * base;
}
`;

const hsl = (h: number, s: number, l: number): string => {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number): string => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

export default monacoExample(
  import.meta.url,
  (stage) => {
    stage.own(
      monaco.editor.create(stage.pane(), {
        value: SAMPLE,
        language: 'java',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );

    const pal = { background: '#1d2330', keyword: '#ff8f5a', string: '#ffd479', comment: '#7f8aa3', number: '#ff6fa8' };

    // Every change redefines the same theme and selects it again
    const apply = (): void => {
      monaco.editor.defineTheme('live', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'keyword', foreground: pal.keyword.slice(1), fontStyle: 'bold' },
          { token: 'string', foreground: pal.string.slice(1) },
          { token: 'comment', foreground: pal.comment.slice(1), fontStyle: 'italic' },
          { token: 'number', foreground: pal.number.slice(1) },
        ],
        colors: { 'editor.background': pal.background },
      });
      monaco.editor.setTheme('live');
      stage.info(`rules: keyword ${pal.keyword}, string ${pal.string}, comment ${pal.comment}, number ${pal.number}\ncolors: editor.background ${pal.background}`);
    };
    apply();
    stage.say('defineTheme + setTheme on every input event');

    for (const key of Object.keys(pal) as (keyof typeof pal)[]) {
      stage.color(key, {
        value: pal[key],
        onInput: (hex) => {
          pal[key] = hex;
          apply();
        },
      });
    }

    if (stage.preview) {
      let hue = 0;
      stage.loop(async () => {
        hue = (hue + 40) % 360;
        pal.keyword = hsl(hue, 0.9, 0.65);
        pal.string = hsl(hue + 90, 0.8, 0.7);
        pal.background = hsl(hue + 200, 0.35, 0.13);
        apply();
        await stage.wait(700);
      });
    }
  },
  { frame: true, hint: 'Drag a colour input: the theme is redefined while you move.' },
);
