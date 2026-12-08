// mouseWheelZoom: Ctrl+wheel zoom, driven in the card by the zoom actions
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const CODE = ['function zoom() {', '  return "bigger or smaller";', '}', 'zoom();'].join('\n');

export default monacoExample(
  import.meta.url,
  async (stage) => {
    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: CODE,
        language: 'javascript',
        mouseWheelZoom: true,
        minimap: { enabled: false },
        automaticLayout: true,
        fontSize: stage.font,
      }),
    );
    stage.say('mouseWheelZoom: true');
    const report = (): void => stage.info(`font size ${editor.getOption(monaco.editor.EditorOption.fontInfo).fontSize}px`);
    stage.own(editor.onDidChangeConfiguration(report));
    report();

    // The same zoom is available as actions
    const run = (id: string): void => void editor.trigger('demo', id, {});
    stage.button('Zoom in', { onClick: () => run('editor.action.fontZoomIn') });
    stage.button('Zoom out', { onClick: () => run('editor.action.fontZoomOut') });
    stage.button('Reset', { onClick: () => run('editor.action.fontZoomReset') });

    if (stage.preview) {
      stage.loop(async () => {
        for (let i = 0; i < 4; i++) {
          run('editor.action.fontZoomIn');
          await stage.wait(500);
        }
        stage.say('editor.action.fontZoomIn ×4');
        await stage.wait(800);
        run('editor.action.fontZoomReset');
        stage.say('editor.action.fontZoomReset');
        await stage.wait(1200);
      });
    }
  },
  { hint: 'Hold Ctrl (or Cmd) and scroll the wheel over the editor.' },
);
