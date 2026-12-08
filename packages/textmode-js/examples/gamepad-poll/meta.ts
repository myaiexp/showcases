// textmode-js example: Gamepad polling
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gamepad polling',
  summary:
    'A glyph moved by the left stick of t.gamepads[0].standard, recoloured by the south button through gamepadButtonPressed(), with gamepadConnected() and gamepadDisconnected() reporting in the caption. With no controller connected a scripted stick runs instead.',
  section: 'Input Events',
  tags: ['gamepads', 'gamepadConnected', 'gamepadDisconnected', 'gamepadButtonPressed'],
  docs: ['repo/docs/event-handling.md', 'repo/api/textmode.js/classes/Textmodifier/methods/gamepadConnected.md', 'repo/api/textmode.js/classes/Textmodifier/methods/gamepadDisconnected.md', 'repo/api/textmode.js/classes/Textmodifier/methods/gamepadButtonPressed.md', 'repo/api/textmode.js/classes/Textmodifier/methods/gamepad.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
