// createModel without a language: the URI's file extension picks it
import * as monaco from 'monaco-editor';
import { monacoExample } from '../../shared/example.ts';

const SAMPLES: [string, string][] = [
  ['config.json', '{\n  "name": "demo",\n  "port": 8080,\n  "debug": true\n}'],
  ['main.py', 'def greet(name):\n    return f"Hello {name}"\n\nprint(greet("world"))'],
  ['query.sql', 'SELECT name, count(*)\nFROM users\nWHERE active = 1\nGROUP BY name;'],
  ['Dockerfile', 'FROM node:22\nWORKDIR /app\nCOPY . .\nRUN npm ci\nCMD ["node", "server.js"]'],
  ['notes.md', '# Heading\n\nSome **bold** text and a [link](#).'],
  ['styles.scss', '$accent: tomato;\n.card {\n  color: $accent;\n  &:hover { color: darken($accent, 10%); }\n}'],
];

export default monacoExample(import.meta.url, async (stage) => {
  const editor = stage.own(
    monaco.editor.create(stage.pane({ height: 220 }), { automaticLayout: true, fontSize: stage.font, minimap: { enabled: false } }),
  );

  // No language argument: Monaco matches each URI against the languages' extensions and filenames
  const models = SAMPLES.map(([file, text]) =>
    stage.own(monaco.editor.createModel(text, undefined, monaco.Uri.parse(`file:///language-from-uri/${file}`))),
  );
  const show = (i: number): void => {
    const model = models[i]!;
    editor.setModel(model);
    stage.say(`${SAMPLES[i]![0]} → '${model.getLanguageId()}'`);
  };
  show(0);

  stage.select('File', { options: SAMPLES.map(([f], i) => ({ value: i, label: f })), onChange: show });
  if (stage.preview) stage.every(2000, (n) => show((n + 1) % SAMPLES.length));
});
