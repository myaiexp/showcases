// Monaco Editor: the code editor from VS Code, as a library for the browser
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Monaco Editor',
  npm: 'monaco-editor',
  tagline:
    'The code editor that powers VS Code, as an MIT library for the browser: models, multi-cursor editing, IntelliSense, diffing, themes, Monarch syntax highlighters and language services for TypeScript, JSON, CSS and HTML.',
  about:
    'monaco.editor.create(container, options) puts a full code editor in a div: a model holds the text, its language and its undo history, the editor is a view of it with hundreds of options, and providers registered per language add completions, hovers, code lenses, inlay hints, folding, colours and more. Decorations, content and overlay widgets and view zones draw on top of the text; the diff editor compares two models; themes and Monarch tokenizers decide how text is coloured. Every example in this gallery is built from the Monaco Editor 0.58.0 README, CHANGELOG and ESM integration guide, the Monarch documentation page, and monaco.d.ts (from the VS Code commit 0.58.0 was built from) with the language-service registers, which is what the API site is generated from. Examples that change something Monaco keeps once per window, such as the theme or a language provider, run in an iframe with their own copy of the editor so they cannot restyle the cards around them.',
  category: 'Text',
  homepage: 'https://microsoft.github.io/monaco-editor/',
  docsUrl: 'https://microsoft.github.io/monaco-editor/docs.html',
  repo: 'https://github.com/microsoft/monaco-editor',
  added: '2026-12-08',
  // The gallery opens on what the editor does at full stretch.
  lead: [
    'mini-language-ide',
    'typescript-intellisense',
    'pair-programming',
    'review-comments',
    'live-html-playground',
    'multi-cursor-rename',
    'big-file-overview',
    'json-config-schema',
  ],
  // Highlights first, then the README's concepts, the API reference in monaco.d.ts order (the
  // editor namespace: options, models, decorations, widgets, actions, events, the diff
  // editor, themes and colorize; then the languages namespace: providers and markers), the
  // language services, and the Monarch page.
  sections: [
    'Highlights',
    'Concepts',
    'Editor options',
    'Models & editing',
    'Decorations',
    'Widgets & view zones',
    'Actions & commands',
    'Events',
    'Diff editor',
    'Themes',
    'Colorize',
    'Language providers',
    'Markers',
    'TypeScript & JavaScript',
    'JSON, CSS & HTML',
    'Monarch',
  ],
});
