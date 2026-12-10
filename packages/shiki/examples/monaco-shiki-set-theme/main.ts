// Every theme the highlighter loaded becomes a Monaco theme, and monaco.editor.setTheme switches between them
import { shikiToMonaco } from '@shikijs/monaco';
import { createHighlighter } from 'shiki';
import './style.css';
import { baseOptions, editorPane, shikiMonacoExample } from '../../shared/monaco-example.ts';

const themes = ['vitesse-dark', 'dracula', 'nord', 'github-light', 'catppuccin-latte', 'tokyo-night'];
const code = `use std::collections::HashMap;

fn count(words: &[&str]) -> usize {
    let mut seen = HashMap::new();
    for w in words {
        *seen.entry(w).or_insert(0) += 1;
    }
    seen.len()
}`;

export default shikiMonacoExample(
  import.meta.url,
  async (stage, monaco) => {
    const highlighter = stage.own(await createHighlighter({ themes, langs: ['rust'] }));
    monaco.languages.register({ id: 'rust' });
    // All six themes are defined here. The first one loaded becomes the current theme.
    shikiToMonaco(highlighter, monaco);

    stage.own(
      monaco.editor.create(editorPane(stage, 'sm-editor'), {
        ...baseOptions(stage),
        value: code,
        language: 'rust',
        theme: themes[0]!,
      }),
    );
    const tag = stage.pane('sm-tag');
    const apply = (id: string) => {
      // shikiToMonaco wraps setTheme so Shiki's tokenizer switches palettes together with Monaco.
      monaco.editor.setTheme(id);
      tag.textContent = id;
    };
    tag.textContent = themes[0]!;

    stage.say('One highlighter, six themes: setTheme repaints the editor with the chosen Shiki theme.');
    stage.select('Theme', { options: themes.map((t) => ({ value: t, label: t })), onChange: apply });
    stage.every(stage.preview ? 1600 : 3000, (n) => apply(themes[(n + 1) % themes.length]!));
  },
  { height: 340 },
);
