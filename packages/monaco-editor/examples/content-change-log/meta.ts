// monaco-editor example: onDidChangeModelContent log
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "onDidChangeModelContent log",
  summary: "Every edit fires onDidChangeModelContent with its ranges and text; the readout lists the latest events with undo and redo flags.",
  section: "Events",
  tags: ['onDidChangeModelContent', 'IModelContentChangedEvent', 'isUndoing', 'isRedoing', 'versionId'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
