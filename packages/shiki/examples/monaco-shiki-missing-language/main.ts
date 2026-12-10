// Languages Monaco has no grammar for are registered by id, and Shiki's grammars colour them
import { shikiToMonaco } from '@shikijs/monaco';
import { createHighlighter } from 'shiki';
import './style.css';
import { baseOptions, editorPane, shikiMonacoExample } from '../../shared/monaco-example.ts';

const samples = {
  zig: `const std = @import("std");

pub fn main() void {
    const n: u32 = 42;
    std.debug.print("n = {d}\\n", .{n});
}`,
  nix: `{ pkgs ? import <nixpkgs> {} }:
pkgs.mkShell {
  buildInputs = [ pkgs.nodejs ];
  shellHook = ''
    echo "ready"
  '';
}`,
  gleam: `import gleam/io

pub fn main() {
  let xs = [1, 2, 3]
  io.debug(list.map(xs, fn(x) { x * 2 }))
}`,
  prisma: `model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  posts Post[]
}`,
} as const;
type Lang = keyof typeof samples;
const langs = Object.keys(samples) as Lang[];

export default shikiMonacoExample(
  import.meta.url,
  async (stage, monaco) => {
    const highlighter = stage.own(await createHighlighter({ themes: ['one-dark-pro'], langs }));
    const known = new Set(monaco.languages.getLanguages().map((l) => l.id));
    const missing = langs.filter((l) => !known.has(l));
    // Monaco has to be told the language exists before Shiki can take it over.
    for (const id of missing) monaco.languages.register({ id });
    shikiToMonaco(highlighter, monaco);

    const editor = stage.own(
      monaco.editor.create(editorPane(stage, 'sm-editor'), {
        ...baseOptions(stage),
        value: samples[langs[0]!],
        language: langs[0]!,
        theme: 'one-dark-pro',
      }),
    );
    const model = editor.getModel()!;
    const tag = stage.pane('sm-tag');
    const show = (lang: Lang) => {
      monaco.editor.setModelLanguage(model, lang);
      model.setValue(samples[lang]);
      tag.textContent = `${lang}: ${known.has(lang) ? 'built into Monaco' : 'registered by the example, coloured by Shiki'}`;
    };
    show(langs[0]!);

    stage.say(`Monaco has ${known.size} languages and none of ${missing.join(', ')}; registering their ids is all it takes.`);
    stage.select('Language', { options: langs.map((l) => ({ value: l, label: l })), onChange: show });
    stage.every(stage.preview ? 2200 : 4000, (n) => show(langs[(n + 1) % langs.length]!));
  },
  { height: 340 },
);
