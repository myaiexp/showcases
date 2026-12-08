// monaco-editor example: Key events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Key events",
  summary: "onKeyDown and onKeyUp give the key code of each key press; the readout shows the KeyCode name and which modifiers were held.",
  section: "Events",
  tags: ['onKeyDown', 'onKeyUp', 'IKeyboardEvent', 'KeyCode', 'ctrlKey', 'shiftKey'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
