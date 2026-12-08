// The find widget: options and the actions that open it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['const cat = "cat";', 'const catalog = [cat, cat];', 'console.log(catalog.length);'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 260 }), {
        value: CODE,
        language: 'javascript',
        // seedSearchStringFromSelection fills the box from the selection when it opens
        find: { seedSearchStringFromSelection: 'selection', addExtraSpaceOnTop: true, autoFindInSelection: 'never' },
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    const run = (id: string): void => void editor.trigger('ui', id, {});
    stage.button('Find', { onClick: () => run('actions.find') });
    stage.button('Replace', { onClick: () => run('editor.action.startFindReplaceAction') });
    stage.button('Close', { onClick: () => run('closeFindWidget') });
    stage.say('find: { seedSearchStringFromSelection: "selection" }');

    if (stage.preview) {
      stage.loop(async () => {
        editor.setSelection(new monaco.Selection(1, 7, 1, 10));
        await stage.wait(700);
        editor.trigger('demo', 'actions.find', {});
        stage.say('actions.find: seeded with the selection "cat"');
        await stage.wait(2200);
        editor.trigger('demo', 'editor.action.startFindReplaceAction', {});
        stage.say('editor.action.startFindReplaceAction');
        await stage.wait(2000);
        editor.trigger('demo', 'closeFindWidget', {});
        await stage.wait(700);
      });
    }
  },
);
