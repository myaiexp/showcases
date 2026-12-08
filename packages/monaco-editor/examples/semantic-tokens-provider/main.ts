// registerDocumentSemanticTokensProvider: a legend, encoded tokens and theme rules that colour them
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `class Pot
let size = 3
function stir(pot)
stir(Pot)
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    // No tokenizer at all: every colour below comes from the semantic provider
    monaco.languages.register({ id: 'kit' });
    const legend = { tokenTypes: ['class', 'function', 'variable'], tokenModifiers: ['declaration'] };

    stage.own(
      monaco.languages.registerDocumentSemanticTokensProvider('kit', {
        getLegend: () => legend,
        provideDocumentSemanticTokens(model) {
          // Five numbers per token: line delta, start delta, length, type index, modifier bits
          const data: number[] = [];
          let prevLine = 0;
          let prevChar = 0;
          for (let line = 0; line < model.getLineCount(); line++) {
            for (const m of model.getLineContent(line + 1).matchAll(/\b[A-Za-z_]\w*\b/g)) {
              const word = m[0];
              if (['class', 'let', 'function'].includes(word)) continue;
              const after = model.getLineContent(line + 1)[m.index + word.length];
              const type = /^[A-Z]/.test(word) ? 0 : after === '(' || /^function/.test(model.getLineContent(line + 1)) && m.index > 8 && after === '(' ? 1 : 2;
              const declared = /^(class|let|function) /.test(model.getLineContent(line + 1)) ? 1 : 0;
              data.push(line - prevLine, line === prevLine ? m.index - prevChar : m.index, word.length, type, declared);
              prevLine = line;
              prevChar = m.index;
            }
          }
          return { data: new Uint32Array(data) };
        },
        releaseDocumentSemanticTokens() {},
      }),
    );

    // Theme rules are named after the semantic token types
    monaco.editor.defineTheme('semantic', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'class', foreground: 'ffd479', fontStyle: 'bold' },
        { token: 'function', foreground: '7fd1ff' },
        { token: 'variable', foreground: 'ff8f9a' },
      ],
      colors: {},
    });

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'kit',
        theme: 'semantic',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        'semanticHighlighting.enabled': true,
      }),
    );
    stage.say('semanticHighlighting.enabled + a legend + rules named class, function, variable');

    const switchOn = (on: boolean): void => {
      editor.updateOptions({ 'semanticHighlighting.enabled': on });
      stage.say(on ? 'semantic tokens on: classes, functions, variables coloured' : 'semantic tokens off: plain text');
    };
    stage.toggle('semanticHighlighting.enabled', { checked: true, onChange: switchOn });

    if (stage.preview) {
      let on = true;
      stage.loop(async () => {
        await stage.wait(1800);
        on = !on;
        switchOn(on);
      });
    }
  },
  { frame: true },
);
