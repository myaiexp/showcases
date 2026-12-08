// The "tasks" language: its Monarch tokenizer, its theme and its configuration
import * as monaco from 'monaco-editor';

/** Registers the language id and how it is coloured and edited. */
export function registerTasks(): monaco.IDisposable[] {
  monaco.languages.register({ id: 'tasks', extensions: ['.tasks'] });

  return [
    // Monarch: one state, rules tried in order; each regex gives a token type
    monaco.languages.setMonarchTokensProvider('tasks', {
      defaultToken: '',
      tokenizer: {
        root: [
          [/^#.*$/, 'heading'],
          [/^\s*\[x\].*$/, 'done'],
          [/^\s*\[ \]/, 'box'],
          [/@[\w-]+/, 'context'],
          [/due:\S+/, 'date'],
          [/!high\b/, 'urgent'],
          [/![\w]+/, 'priority'],
          [/#\d+/, 'number'],
        ],
      },
    }),
    // Brackets and auto-closing for the language's checkboxes
    monaco.languages.setLanguageConfiguration('tasks', {
      brackets: [['[', ']']],
      autoClosingPairs: [{ open: '[', close: ']' }],
    }),
  ];
}

/** Token colours for the language's own token types, on top of vs-dark. */
export function defineTasksTheme(): void {
  monaco.editor.defineTheme('tasks-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'heading', foreground: 'ffcc66', fontStyle: 'bold' },
      { token: 'done', foreground: '6b7280', fontStyle: 'strikethrough' },
      { token: 'box', foreground: '60a5fa' },
      { token: 'context', foreground: 'c084fc' },
      { token: 'date', foreground: '34d399' },
      { token: 'urgent', foreground: 'f87171', fontStyle: 'bold' },
      { token: 'priority', foreground: 'fb923c' },
      { token: 'number', foreground: '38bdf8' },
    ],
    colors: { 'editor.background': '#15171c' },
  });
}

export const START = `# Groceries
[ ] milk @shop due:2026-12-10
[x] bread @shop
[ ] call Ada @phone !high

# Work
[ ] review #42 @desk due:2026-12-09 !high
[ ] write release notes @desk due:2026-13-01
[x] book the train @phone
`;
