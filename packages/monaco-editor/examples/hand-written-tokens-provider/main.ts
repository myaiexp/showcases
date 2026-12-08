// setTokensProvider: a tokenizer written by hand, with a state object carried from line to line
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `Plan #launch with @maya
 ## notes: keep @it #simple
#done
`;

// The state is what the tokenizer remembers at a line end: here, nothing but a counter
class State implements monaco.languages.IState {
  readonly lines: number;
  constructor(lines = 0) {
    this.lines = lines;
  }
  clone(): State {
    return new State(this.lines);
  }
  equals(other: monaco.languages.IState): boolean {
    return other instanceof State && other.lines === this.lines;
  }
}

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'social' });

    stage.own(
      monaco.languages.setTokensProvider('social', {
        getInitialState: () => new State(),
        // One call per line: return where each token starts and its type
        tokenize(line, state) {
          const tokens: monaco.languages.IToken[] = [];
          for (const m of line.matchAll(/#\w+|@\w+|[^#@]+/g)) {
            const type = m[0].startsWith('#') ? 'keyword' : m[0].startsWith('@') ? 'type' : 'source';
            tokens.push({ startIndex: m.index, scopes: type });
          }
          return { tokens, endState: new State((state as State).lines + 1) };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'social', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    const model = editor.getModel()!;
    stage.say('setTokensProvider(id, { getInitialState, tokenize(line, state) })');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(900);
        await stage.type(editor, '\nthanks @team for #help');
        await stage.wait(2400);
      });
    }
  },
  { frame: true },
);
