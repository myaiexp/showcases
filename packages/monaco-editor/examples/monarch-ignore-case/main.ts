// ignoreCase: the same keyword list matches SELECT, select and Select, or only select
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const START = `SELECT name FROM people
select name from people
Select Name From People
`;

export default monacoExample(
  import.meta.url,
  (stage) => {
    monaco.languages.register({ id: 'query' });

    // Setting a tokenizer again replaces the old one; keep the registration to dispose it
    let registration = { dispose() {} };
    stage.own({ dispose: () => registration.dispose() });
    const define = (ignoreCase: boolean): void => {
      registration.dispose();
      registration = monaco.languages.setMonarchTokensProvider('query', {
        ignoreCase,
        keywords: ['select', 'from', 'where'],
        tokenizer: {
          root: [[/[a-zA-Z]+/, { cases: { '@keywords': 'keyword', '@default': 'identifier' } }]],
        },
      });
      stage.say(`ignoreCase: ${ignoreCase} — keywords are lower case in the list`);
    };
    define(true);

    stage.own(
      monaco.editor.create(stage.pane({ height: 200 }), { value: START, language: 'query', automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
    );
    stage.toggle('ignoreCase', { checked: true, onChange: define });

    if (stage.preview) {
      let on = true;
      stage.loop(async () => {
        await stage.wait(2000);
        on = !on;
        define(on);
      });
    }
  },
  { frame: true },
);
