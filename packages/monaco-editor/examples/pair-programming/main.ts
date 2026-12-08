// Two collaborators in one file: remote carets, selections and name tags over live edits
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import { START, scripts, type Step } from './script.ts';
import './style.css';

/** A remote user: their caret and selection as decorations, their name as a content widget. */
class Peer {
  readonly decorations: monaco.editor.IEditorDecorationsCollection;
  readonly tag = document.createElement('div');
  readonly widget: monaco.editor.IContentWidget;
  selection = new monaco.Selection(1, 1, 1, 1);
  readonly editor: monaco.editor.ICodeEditor;
  readonly name: string;

  constructor(editor: monaco.editor.ICodeEditor, name: string) {
    this.editor = editor;
    this.name = name;
    this.decorations = editor.createDecorationsCollection();
    this.tag.className = `peer-tag peer-${name.toLowerCase()}`;
    this.tag.textContent = name;
    this.widget = {
      getId: () => `pair-programming.${name}`,
      getDomNode: () => this.tag,
      // Above the caret, or below it on the first line
      getPosition: () => ({
        position: this.selection.getPosition(),
        preference: [monaco.editor.ContentWidgetPositionPreference.ABOVE, monaco.editor.ContentWidgetPositionPreference.BELOW],
      }),
    };
    editor.addContentWidget(this.widget);
  }

  /** Moves the caret (and selection) and redraws both, then repositions the name tag. */
  select(selection: monaco.Selection): void {
    this.selection = selection;
    const cls = this.name.toLowerCase();
    const caret = selection.getPosition();
    this.decorations.set([
      { range: selection, options: { className: `peer-sel-${cls}`, stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges } },
      { range: monaco.Range.fromPositions(caret), options: { beforeContentClassName: `peer-caret peer-caret-${cls}` } },
    ]);
    this.editor.layoutContentWidget(this.widget);
  }

  /** Types one piece of text where the caret is, as an edit coming from elsewhere. */
  type(model: monaco.editor.ITextModel, text: string): void {
    const at = this.selection;
    // applyEdits changes the model without touching the local user's undo stack
    model.applyEdits([{ range: at, text, forceMoveMarkers: true }]);
    const end = model.getPositionAt(model.getOffsetAt(at.getStartPosition()) + text.length);
    this.select(monaco.Selection.fromPositions(end));
  }

  dispose(): void {
    this.editor.removeContentWidget(this.widget);
    this.decorations.clear();
  }
}

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const model = stage.own(monaco.editor.createModel(START, 'python'));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 360 }), {
        model,
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: !stage.preview },
        lineNumbersMinChars: 2,
        // Leave room above line 1 for a name tag
        padding: { top: stage.preview ? 14 : 20 },
      }),
    );
    const peers = { Ada: stage.own(new Peer(editor, 'Ada')), Lin: stage.own(new Peer(editor, 'Lin')) };

    // Play each peer's steps side by side; selection steps highlight, type steps edit
    const play = async (steps: Step[], peer: Peer): Promise<void> => {
      for (const step of steps) {
        if (step.select) peer.select(new monaco.Selection(...step.select));
        for (const ch of step.type ?? '') {
          peer.type(model, ch);
          await stage.wait(70);
        }
        await stage.wait(step.pause ?? 400);
      }
    };
    stage.loop(async () => {
      model.setValue(START);
      peers.Ada.select(new monaco.Selection(5, 1, 5, 1));
      peers.Lin.select(new monaco.Selection(1, 1, 1, 1));
      stage.say('Ada and Lin are editing');
      await Promise.all([play(scripts.Ada, peers.Ada), play(scripts.Lin, peers.Lin)]);
      stage.say('Both done');
      await stage.wait(2500);
    });
  },
  { hint: 'Type anywhere: the remote edits land around your own' },
);
