// blockly example: Quoting Strings Per Language
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quoting Strings Per Language',
  summary:
    'The same awkward text, with quotes, a backslash and a newline, quoted by the JavaScript, Python, Lua, Dart and PHP generators. quote_ and multiline_quote_ do the language-specific escaping a generator needs for text fields.',
  section: 'Code Generation',
  tags: ['quote_', 'multiline_quote_', 'javascriptGenerator', 'pythonGenerator', 'luaGenerator', 'dartGenerator', 'phpGenerator'],
  docs: [
    'repo/packages/docs/docs/guides/create-custom-blocks/code-generation/fields.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-09',
});
