// folding options: gutter controls, strategy and highlight, with fold actions
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = [
  'function outer() {',
  '  function inner() {',
  '    const a = 1;',
  '    const b = 2;',
  '    return a + b;',
  '  }',
  '  if (inner() > 2) {',
  '    console.log("big");',
  '  }',
  '  return inner;',
  '}',
].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane(), {
      value: CODE,
      language: 'javascript',
      folding: true,
      showFoldingControls: 'always',
      foldingStrategy: 'indentation',
      foldingHighlight: true,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );

  type Show = 'always' | 'never' | 'mouseover';
  const apply = (show: Show): void => {
    editor.updateOptions({ showFoldingControls: show });
    stage.say(`showFoldingControls: '${show}'`);
  };
  stage.select<Show>('showFoldingControls', {
    options: (['always', 'mouseover', 'never'] as Show[]).map((v) => ({ value: v, label: v })),
    value: 'always',
    onChange: apply,
  });
  stage.toggle('foldingHighlight', { checked: true, onChange: (v) => editor.updateOptions({ foldingHighlight: v }) });
  stage.toggle('folding', { checked: true, onChange: (v) => editor.updateOptions({ folding: v }) });
  // Built-in actions fold and unfold from code
  stage.button('Fold all', { onClick: () => void editor.getAction('editor.foldAll')?.run() });
  stage.button('Unfold all', { onClick: () => void editor.getAction('editor.unfoldAll')?.run() });
  apply('always');

  if (stage.preview) {
    stage.loop(async () => {
      await stage.wait(900);
      editor.trigger('demo', 'editor.foldAll', {});
      stage.say("editor.foldAll, showFoldingControls: 'always'");
      await stage.wait(1500);
      editor.trigger('demo', 'editor.unfoldAll', {});
      editor.trigger('demo', 'editor.foldLevel2', {});
      stage.say('editor.foldLevel2 folds the inner blocks');
      await stage.wait(1800);
      editor.trigger('demo', 'editor.unfoldAll', {});
      await stage.wait(800);
    });
  }
});
