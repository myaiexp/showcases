// saveViewState/restoreViewState: tabs that remember where you were
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const lines = (name: string): string => Array.from({ length: 80 }, (_, i) => `${name} line ${i + 1}`).join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const files = ['alpha.txt', 'beta.txt'].map((name) => stage.own(monaco.editor.createModel(lines(name), 'plaintext', monaco.Uri.parse(`file:///view-state-tabs/${name}`))));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), {
        model: files[0]!,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );

    const states = new Map<monaco.editor.ITextModel, monaco.editor.ICodeEditorViewState | null>();
    let current = 0;
    const open = (i: number): void => {
      // Save where we were in the old model, switch, then restore the new one's state
      states.set(files[current]!, editor.saveViewState());
      current = i;
      editor.setModel(files[i]!);
      editor.restoreViewState(states.get(files[i]!) ?? null);
      stage.say(`editing ${files[i]!.uri.path.slice(1)}`);
    };
    stage.button('alpha.txt', { onClick: () => open(0) });
    stage.button('beta.txt', { onClick: () => open(1) });
    stage.say('editing alpha.txt');

    if (stage.preview) {
      stage.loop(async () => {
        editor.setScrollTop(300);
        editor.setPosition({ lineNumber: 25, column: 3 });
        await stage.wait(1000);
        open(1);
        editor.setScrollTop(40);
        editor.setPosition({ lineNumber: 3, column: 1 });
        await stage.wait(1200);
        open(0);
        stage.say('back in alpha.txt: scroll and cursor restored');
        await stage.wait(1800);
        open(1);
        await stage.wait(1000);
        open(0);
        editor.setScrollTop(0);
        states.clear();
      });
    }
  },
  { hint: 'Scroll or click in one file, switch, then switch back.' },
);
