// registerCodeLensProvider: clickable lenses above each task, wired to a registered command
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `task build
  compile all
task test
  run the suite
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'tasks' });

    // A lens runs a command by id: register the command first
    stage.own(
      monaco.editor.registerCommand('tasks.run', (_accessor, name: string) => {
        stage.info(`tasks.run('${name}') was called by a lens click`);
        stage.say(`Ran "${name}"`);
      }),
    );

    stage.own(
      monaco.languages.registerCodeLensProvider('tasks', {
        provideCodeLenses(model) {
          const lenses: monaco.languages.CodeLens[] = [];
          for (let line = 1; line <= model.getLineCount(); line++) {
            const task = /^task (\w+)/.exec(model.getLineContent(line));
            if (!task) continue;
            // A lens sits above its range's first line; its command is what a click runs
            lenses.push({
              range: new monaco.Range(line, 1, line, 1),
              command: { id: 'tasks.run', title: `Run ${task[1]}`, arguments: [task[1]] },
            });
          }
          return { lenses, dispose() {} };
        },
      }),
    );

    const editor = stage.own(
      monaco.editor.create(stage.pane(), {
        value: START,
        language: 'tasks',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        codeLens: true,
      }),
    );
    const model = editor.getModel()!;
    stage.say('provideCodeLenses → CodeLens { range, command }');

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        editor.setPosition(model.getFullModelRange().getEndPosition());
        await stage.wait(1500);
        await stage.type(editor, 'task deploy\n  ship it\n');
        await stage.wait(2800);
      });
    }
  },
  { frame: true, hint: 'Click "Run build" above a task. Type a new "task name" line to get another lens.' },
);
