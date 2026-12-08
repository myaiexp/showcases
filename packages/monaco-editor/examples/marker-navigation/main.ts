// editor.action.marker.next: step through problems in an inline peek with related info
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const TEXT = `const user = load();
send(user.mail);
const user = backup();
log(user.nmae);
`;

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(TEXT, 'javascript', monaco.Uri.parse('file:///marker-navigation/app.js')));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), { model, automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );

    // relatedInformation points at other places that explain the problem
    monaco.editor.setModelMarkers(model, 'navigation-demo', [
      {
        severity: monaco.MarkerSeverity.Error,
        message: "Cannot redeclare block-scoped variable 'user'.",
        code: 'E2451',
        source: 'demo',
        startLineNumber: 3, startColumn: 7, endLineNumber: 3, endColumn: 11,
        relatedInformation: [{ resource: model.uri, message: "'user' was also declared here.", startLineNumber: 1, startColumn: 7, endLineNumber: 1, endColumn: 11 }],
      },
      { severity: monaco.MarkerSeverity.Warning, message: "Property 'mail' may be undefined.", source: 'demo', startLineNumber: 2, startColumn: 11, endLineNumber: 2, endColumn: 15 },
      { severity: monaco.MarkerSeverity.Error, message: "Property 'nmae' does not exist. Did you mean 'name'?", source: 'demo', startLineNumber: 4, startColumn: 10, endLineNumber: 4, endColumn: 14 },
    ]);

    // The built-in actions open the marker peek at the next or previous problem
    const step = (id: 'editor.action.marker.next' | 'editor.action.marker.prev'): void => {
      editor.trigger('demo', id, {});
      stage.say(`${id} → line ${editor.getPosition()?.lineNumber}`);
    };
    stage.button('Previous problem', { onClick: () => step('editor.action.marker.prev') });
    stage.button('Next problem (F8)', { onClick: () => step('editor.action.marker.next') });
    if (stage.preview) stage.every(2200, () => step('editor.action.marker.next'));
  },
  { hint: 'Press F8 in the editor, or use the buttons' },
);
