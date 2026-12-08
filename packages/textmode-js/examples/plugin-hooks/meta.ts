// textmode-js example: Plugin lifecycle hooks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Plugin lifecycle hooks',
  summary:
    'A small plugin registers a callback for each lifecycle hook with context.on(): preSetup, postSetup, preDraw, layerPreRender, layerPostRender, layerOutput, compositeOutput and postDraw. The sketch prints the order they fired in for the last frame, with its own draw() highlighted in the middle.',
  section: 'Plugins',
  tags: ['TextmodePlugin', 'plugins', 'context.on', 'preDraw', 'layerOutput', 'compositeOutput', 'postDraw'],
  docs: ['repo/docs/plugins.md', 'repo/api/textmode.js/namespaces/plugins/interfaces/TextmodePlugin.md'],
  provenance: 'pure',
  added: '2026-12-08',
});
