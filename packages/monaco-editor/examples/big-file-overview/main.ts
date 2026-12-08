// Finding your way in a long file: minimap section headers, sticky scroll and folding
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import { longFile } from './long-file.ts';

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(longFile(), 'typescript'));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 420 }), {
      model,
      automaticLayout: true,
      fontSize: stage.font,
      // `// #region name` and `// MARK: name` comments become headings in the minimap
      minimap: { enabled: true, showRegionSectionHeaders: true, showMarkSectionHeaders: true, sectionHeaderFontSize: stage.preview ? 7 : 10, scale: stage.preview ? 1 : 2, size: 'proportional' },
      // The enclosing class and method stay pinned at the top as you scroll
      stickyScroll: { enabled: true, maxLineCount: 3 },
      // Fold regions and blocks from the gutter; show the arrows all the time
      folding: true,
      showFoldingControls: 'always',
      foldingHighlight: true,
      smoothScrolling: true,
    }),
  );
  stage.say(`${model.getLineCount()} lines · minimap section headers · sticky scroll`);

  // Fold every region with the built-in action, then unfold them
  stage.button('Fold all regions', { onClick: () => editor.trigger('demo', 'editor.foldAllMarkerRegions', {}) });
  stage.button('Unfold all', { onClick: () => editor.trigger('demo', 'editor.unfoldAll', {}) });

  if (stage.preview) {
    // Glide down through the file so the sticky lines change, then jump back
    stage.loop(async () => {
      for (let line = 1; line < model.getLineCount(); line += 18) {
        editor.setScrollTop(editor.getTopForLineNumber(line), monaco.editor.ScrollType.Smooth);
        const top = editor.getVisibleRanges()[0]?.startLineNumber ?? line;
        stage.say(`line ${top} of ${model.getLineCount()}`);
        await stage.wait(420);
      }
      editor.trigger('demo', 'editor.foldAllMarkerRegions', {});
      editor.setScrollTop(0);
      stage.say('editor.foldAllMarkerRegions');
      await stage.wait(2200);
      editor.trigger('demo', 'editor.unfoldAll', {});
    });
  }
});
