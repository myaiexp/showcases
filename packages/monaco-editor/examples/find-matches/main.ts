// findMatches: search results as ranges, marked with decorations
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import './style.css';

const CODE = [
  'const user = getUser(id);',
  'if (!user) throw new Error("no user " + id);',
  'log(user.name, User.count);',
  'return user.email;',
].join('\n');

export default monacoExample(import.meta.url, async (stage) => {
  const model = stage.own(monaco.editor.createModel(CODE, 'javascript', monaco.Uri.parse('file:///find-matches/main.js')));
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 240 }), {
      model,
      minimap: { enabled: false },
      automaticLayout: true,
      fontSize: stage.font,
    }),
  );
  const marks = editor.createDecorationsCollection();

  const s = { query: 'user', regex: false, caseSensitive: false, word: false };
  const search = (): void => {
    // findMatches(searchString, searchOnlyEditableRange, isRegex, matchCase, wordSeparators, captureMatches)
    const found = model.findMatches(s.query, false, s.regex, s.caseSensitive, s.word ? ' \t.,;()!"+' : null, false);
    marks.set(found.map((m) => ({ range: m.range, options: { inlineClassName: 'fm-hit' } })));
    stage.say(`findMatches(${JSON.stringify(s.query)}) → ${found.length} matches`);
    stage.info(found.map((m) => m.range.toString()).join('\n'));
  };
  const t = stage.text('search', { value: s.query, onChange: (v) => ((s.query = v), search()) });
  stage.toggle('regex', { checked: false, onChange: (v) => ((s.regex = v), search()) });
  stage.toggle('match case', { checked: false, onChange: (v) => ((s.caseSensitive = v), search()) });
  stage.toggle('whole word', { checked: false, onChange: (v) => ((s.word = v), search()) });
  search();

  if (stage.preview) {
    stage.loop(async () => {
      for (const [q, regex, cs] of [['user', false, false], ['User', false, true], ['\\w+\\(', true, false], ['id', false, false]] as const) {
        Object.assign(s, { query: q, regex, caseSensitive: cs });
        t?.set(q);
        search();
        await stage.wait(1700);
      }
    });
  }
});
