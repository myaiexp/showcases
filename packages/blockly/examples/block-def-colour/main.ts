// Block colour as a hue, a hex string and a named style, plus a live setColour
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  { type: 'bdcol_hue', message0: 'colour: hue 20', previousStatement: null, nextStatement: null, colour: 20 },
  { type: 'bdcol_hex', message0: 'colour: hex #2a9d8f', previousStatement: null, nextStatement: null, colour: '#2a9d8f' },
  // A style is a name in the workspace theme's blockStyles, so a theme can recolour it later.
  { type: 'bdcol_style', message0: 'style: math_blocks', previousStatement: null, nextStatement: null, style: 'math_blocks' },
  { type: 'bdcol_lamp', message0: 'mood lamp', previousStatement: null, nextStatement: null, colour: 0 },
]);

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'bdcol_hue',
        x: 24,
        y: 20,
        next: { block: { type: 'bdcol_hex', next: { block: { type: 'bdcol_style', next: { block: { type: 'bdcol_lamp' } } } } } },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'The last block is recoloured from code every 100ms with setColour(hue).' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.2 } }));
  Blockly.serialization.workspaces.load(state, workspace);
  const lamp = workspace.getAllBlocks().find((b) => b.type === 'bdcol_lamp')!;
  stage.demo(100, (i) => lamp.setColour((i * 6) % 360));
  return stage.dispose;
}
