// monaco-editor example: Signature help with overloads
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Signature help with overloads',
  summary: 'Typing mix( opens a parameter hint with two overloads; each comma moves the highlighted parameter, and the second overload takes over at the third.',
  section: 'Language providers',
  tags: ['monaco.languages.registerSignatureHelpProvider', 'SignatureHelp', 'SignatureInformation', 'signatureHelpTriggerCharacters', 'parameterHints'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
