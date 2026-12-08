// A code review: a diff with comment threads in view zones and markers in the gutter
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import { COMMENTS, MODIFIED, ORIGINAL } from './review.ts';
import './style.css';

/** A comment card: the DOM a view zone shows between two lines. */
function card(author: string, text: string): HTMLElement {
  const box = document.createElement('div');
  box.className = 'review-card';
  const who = document.createElement('b');
  who.textContent = author;
  box.append(who, ` ${text}`);
  return box;
}

export default monacoExample(import.meta.url, async (stage) => {
  const diff = stage.own(
    monaco.editor.createDiffEditor(stage.pane({ height: 420 }), {
      automaticLayout: true,
      fontSize: stage.font,
      minimap: { enabled: false },
      glyphMargin: true,
      // Only the changes and a little context; a narrow pane (a card) shows one column
      hideUnchangedRegions: { enabled: true, contextLineCount: 2 },
      renderSideBySideInlineBreakpoint: 600,
    }),
  );
  diff.setModel({
    original: stage.own(monaco.editor.createModel(ORIGINAL, 'python')),
    modified: stage.own(monaco.editor.createModel(MODIFIED, 'python')),
  });
  const editor = diff.getModifiedEditor();

  // Each thread: a gutter icon (a glyph-margin decoration) and a card (a view zone) under its line
  const gutter = editor.createDecorationsCollection();
  let zones: string[] = [];
  const show = (count: number): void => {
    const shown = COMMENTS.slice(0, count);
    gutter.set(shown.map((c) => ({ range: new monaco.Range(c.line, 1, c.line, 1), options: { glyphMarginClassName: 'review-glyph', glyphMarginHoverMessage: { value: `**${c.author}**: ${c.text}` } } })));
    editor.changeViewZones((accessor) => {
      for (const id of zones) accessor.removeZone(id);
      zones = shown.map((c) => accessor.addZone({ afterLineNumber: c.line, heightInPx: stage.preview ? 34 : 44, domNode: card(c.author, c.text) }));
    });
    stage.say(`${count} of ${COMMENTS.length} comments`);
  };
  stage.onDispose(() => editor.changeViewZones((accessor) => zones.forEach((id) => accessor.removeZone(id))));

  // Wait for the first diff so the hidden regions are settled before zones go in
  await new Promise<void>((resolve) => {
    const once = diff.onDidUpdateDiff(() => (once.dispose(), resolve()));
    stage.onDispose(resolve);
  });
  if (stage.disposed) return;
  show(COMMENTS.length);
  stage.button('Resolve all', { onClick: () => show(0) });
  stage.button('Show comments', { onClick: () => show(COMMENTS.length) });

  if (stage.preview) {
    stage.loop(async () => {
      for (let n = 0; n <= COMMENTS.length; n++) {
        show(n);
        if (n > 0) editor.revealLineInCenter(COMMENTS[n - 1]!.line);
        await stage.wait(1700);
      }
      await stage.wait(1500);
    });
  }
});
