// registerRenameProvider: F2 asks for a new name and applies edits across the document
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `let total = 0
total = total + 5
show total
`;

const KEYWORDS = ['let', 'show'];

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'calc' });

    stage.own(
      monaco.languages.registerRenameProvider('calc', {
        // Which text is being renamed, or why it can't be
        resolveRenameLocation(model, position) {
          const word = model.getWordAtPosition(position);
          if (!word) return { range: new monaco.Range(1, 1, 1, 1), text: '', rejectReason: 'Nothing to rename here' };
          const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
          if (KEYWORDS.includes(word.word)) return { range, text: word.word, rejectReason: `"${word.word}" is a keyword` };
          return { range, text: word.word };
        },
        // The edits for the new name: every whole-word match
        provideRenameEdits(model, position, newName) {
          const word = model.getWordAtPosition(position);
          if (!word) return { edits: [] };
          const edits = model.findMatches(`\\b${word.word}\\b`, false, true, true, null, false).map((m) => ({
            resource: model.uri,
            versionId: model.getVersionId(),
            textEdit: { range: m.range, text: newName },
          }));
          stage.info(`renamed "${word.word}" to "${newName}" in ${edits.length} places`);
          return { edits };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'calc',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
      }),
    );
    const model = editor.getModel()!;
    stage.say('resolveRenameLocation + provideRenameEdits → WorkspaceEdit');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition({ lineNumber: 2, column: 4 });
        await stage.wait(900);
        editor.trigger('demo', 'editor.action.rename', {});
        await stage.wait(2400);
      });
    }
  },
  { frame: true, hint: 'Put the cursor on "total" and press F2. Try it on "let": it is refused.' },
);
