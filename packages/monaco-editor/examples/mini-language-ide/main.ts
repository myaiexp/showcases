// A language from scratch: tokenizer, theme, completions, hovers, code lenses and errors
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';
import { START, defineTasksTheme, registerTasks } from './language.ts';

const CONTEXTS = ['shop', 'phone', 'desk', 'home'];
const TODAY = new Date('2026-12-08');
const DATE = /due:(\S+)/;

/** Days from TODAY to an ISO date, or null when it is not a real date. */
function daysUntil(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const d = m ? new Date(`${iso}T00:00:00Z`) : null;
  if (!m || !d || Number.isNaN(d.getTime()) || d.getUTCMonth() + 1 !== Number(m[2])) return null;
  return Math.round((d.getTime() - TODAY.getTime()) / 86_400_000);
}

export default monacoExample(
  import.meta.url,
  async (stage) => {
    // 1. The language and its colours (language.ts)
    for (const d of registerTasks()) stage.own(d);
    defineTasksTheme();
    const model = stage.own(monaco.editor.createModel(START, 'tasks'));
    const editor = stage.own(
      monaco.editor.create(stage.pane({ height: 360 }), {
        model,
        theme: 'tasks-dark',
        automaticLayout: true,
        fontSize: stage.font,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
      }),
    );

    // 2. Completions: contexts after "@", and a snippet for a new task
    stage.own(
      monaco.languages.registerCompletionItemProvider('tasks', {
        triggerCharacters: ['@'],
        provideCompletionItems(model, position) {
          const word = model.getWordUntilPosition(position);
          const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
          const before = model.getLineContent(position.lineNumber).slice(0, word.startColumn - 1);
          if (before.endsWith('@')) {
            return { suggestions: CONTEXTS.map((c) => ({ label: c, kind: monaco.languages.CompletionItemKind.Folder, insertText: c, range })) };
          }
          return {
            suggestions: [
              {
                label: 'task',
                kind: monaco.languages.CompletionItemKind.Snippet,
                documentation: 'A new open task with a context and a due date',
                insertText: '[ ] ${1:what} @${2:desk} due:${3:2026-12-12}',
                insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                range,
              },
            ],
          };
        },
      }),
    );

    // 3. Hovers: how far away a due date is
    stage.own(
      monaco.languages.registerHoverProvider('tasks', {
        provideHover(model, position) {
          const line = model.getLineContent(position.lineNumber);
          const m = DATE.exec(line);
          if (!m) return null;
          const start = m.index + 1;
          if (position.column < start || position.column > start + m[0].length) return null;
          const days = daysUntil(m[1]!);
          const text = days === null ? 'Not a date' : days === 0 ? 'Due **today**' : days > 0 ? `Due in **${days}** day(s)` : `**${-days}** day(s) late`;
          return { range: new monaco.Range(position.lineNumber, start, position.lineNumber, start + m[0].length), contents: [{ value: text }] };
        },
      }),
    );

    // 4. Code lenses: a count of open and done tasks above each heading
    stage.own(
      monaco.languages.registerCodeLensProvider('tasks', {
        provideCodeLenses(model) {
          const lines = model.getLinesContent();
          const lenses: monaco.languages.CodeLens[] = [];
          lines.forEach((line, i) => {
            if (!line.startsWith('#')) return;
            let open = 0;
            let done = 0;
            for (let j = i + 1; j < lines.length && !lines[j]!.startsWith('#'); j++) {
              if (lines[j]!.startsWith('[ ]')) open++;
              if (lines[j]!.startsWith('[x]')) done++;
            }
            lenses.push({ range: new monaco.Range(i + 1, 1, i + 1, 1), command: { id: '', title: `${open} open · ${done} done` } });
          });
          return { lenses, dispose() {} };
        },
      }),
    );

    // 5. Errors: a due date that is not a real date becomes a marker, on every edit
    const validate = (): void => {
      const markers: monaco.editor.IMarkerData[] = [];
      model.getLinesContent().forEach((line, i) => {
        const m = DATE.exec(line);
        if (m && daysUntil(m[1]!) === null) {
          markers.push({ severity: monaco.MarkerSeverity.Error, message: `"${m[1]}" is not a date (YYYY-MM-DD)`, startLineNumber: i + 1, startColumn: m.index + 5, endLineNumber: i + 1, endColumn: m.index + m[0].length + 1 });
        }
      });
      monaco.editor.setModelMarkers(model, 'tasks', markers);
      stage.say(markers.length ? `${markers.length} error: ${markers[0]!.message}` : 'tasks: no errors');
    };
    validate();
    stage.own(model.onDidChangeContent(validate));

    if (stage.preview) {
      stage.loop(async () => {
        model.setValue(START);
        await stage.wait(1200);
        editor.setPosition({ lineNumber: 2, column: 25 });
        editor.trigger('demo', 'editor.action.showHover', {});
        await stage.wait(2000);
        editor.setPosition({ lineNumber: 4, column: model.getLineMaxColumn(4) });
        await stage.type(editor, '\n[ ] buy stamps @', { cps: 14 });
        await stage.wait(1400);
        editor.trigger('demo', 'acceptSelectedSuggestion', {});
        await stage.wait(1800);
      });
    }
  },
  { frame: true, hint: 'Type @ for contexts, or "task" for a snippet; hover a due date' },
);
