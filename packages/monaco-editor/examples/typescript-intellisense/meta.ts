// monaco-editor example: TypeScript IntelliSense
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'TypeScript IntelliSense',
  summary: 'The TypeScript worker at work: an extra lib declares a small synth API, so typing "synth." lists its members, hovering shows their docs, and a wrong argument type turns up as a marker.',
  section: 'Highlights',
  tags: ['monaco.typescript.typescriptDefaults', 'addExtraLib', 'setCompilerOptions', 'createModel', 'getModelMarkers', 'onDidChangeMarkers', 'editor.action.triggerSuggest', 'editor.action.showHover'],
  docs: ['repo/src/languages/features/typescript/register.ts', 'repo/src/vs/monaco.d.ts', 'repo/CHANGELOG.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
