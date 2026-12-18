// Shiki: syntax highlighting with VS Code's TextMate grammars and themes, plus its companion packages
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Shiki',
  npm: 'shiki',
  tagline:
    'Syntax highlighting with the same TextMate grammars and themes as VS Code: 200+ languages and 60+ themes, as HTML, tokens or a hast tree, in any JavaScript runtime.',
  about: [
    'Shiki (式, "style") runs the grammars VS Code uses, so code looks the way it does in the editor, and it outputs plain HTML with inline colours: no CSS to ship, no client runtime needed.',
    'Every stage is open. codeToTokens hands you themed tokens to draw anywhere, codeToHast a tree to transform, and transformers and decorations rewrite lines, words and ranges. Dual themes switch light and dark with CSS variables, and grammar state lets a snippet start mid-file.',
    'Its companion packages from the same repo are here too: notation transformers for diffs, focus and highlights, VS Code-style bracket colours, Magic Move for animated code steps, streaming highlighting for text that arrives in chunks, a markdown-it plugin and Monaco Editor highlighting.',
  ].join(' '),
  category: 'Text',
  homepage: 'https://shiki.style',
  docsUrl: 'https://shiki.style/guide/',
  repo: 'https://github.com/shikijs/shiki',
  added: '2026-12-10',
  // The Highlights open on what Shiki does best, strongest first.
  lead: [
    'code-morph',
    'live-editor',
    'day-night',
    'theme-carousel',
    'code-review',
    'scope-inspector',
    'token-minimap',
    'terminal-log',
    'code-snapshot',
    'polyglot',
  ],
  // Highlights first, then the shiki.style guide's order (usage, themes and languages, dual themes,
  // theme colours, transformers, decorations, grammar state, engines and bundles), then the
  // package pages for the companion packages.
  sections: [
    'Highlights',
    'Usage',
    'Themes',
    'Languages',
    'Dual Themes',
    'Theme Colors',
    'Transformers',
    'Decorations',
    'Grammar State',
    'Engines and Bundles',
    '@shikijs/transformers',
    '@shikijs/colorized-brackets',
    '@shikijs/magic-move',
    '@shikijs/stream',
    '@shikijs/markdown-it',
    '@shikijs/monaco',
  ],
});
