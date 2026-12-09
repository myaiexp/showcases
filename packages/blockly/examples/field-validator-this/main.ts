// Validators that recolour their own block through getSourceBlock and bind
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const HUES: Record<string, number> = { CALM: 200, ENERGETIC: 20, FOCUSED: 120 };

Blockly.Blocks['fdthis_mood'] = {
  init: function (this: Blockly.Block) {
    // In a validator `this` is the field, so the block comes from getSourceBlock().
    const validator = function (this: Blockly.Field, mood: string) {
      this.getSourceBlock()?.setColour(HUES[mood] ?? 0);
      return undefined;
    };
    this.appendDummyInput().appendField('playlist mood').appendField(new Blockly.FieldDropdown([['calm', 'CALM'], ['energetic', 'ENERGETIC'], ['focused', 'FOCUSED']], validator), 'MOOD');
    this.setColour(HUES.CALM!);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};
function shade(this: Blockly.Block, vol: number): number {
  this.setColour(200 - vol * 15);
  return vol;
}
// The same idea with bind(): `this` inside the validator is the block.
Blockly.Blocks['fdthis_volume'] = {
  init: function (this: Blockly.Block) {
    this.appendDummyInput().appendField('volume').appendField(new Blockly.FieldNumber(5, 0, 10, 1, (vol: string | number) => shade.call(this, Number(vol))), 'VOL');
    this.setColour(200);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  },
};
javascriptGenerator.forBlock['fdthis_mood'] = (b) => `playlist.mood = '${b.getFieldValue('MOOD').toLowerCase()}';\n`;
javascriptGenerator.forBlock['fdthis_volume'] = (b) => `player.volume = ${b.getFieldValue('VOL')};\n`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 360, hint: 'Change the mood or the volume: the validator recolours its own block.' });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, zoom: { startScale: 1.3 } }));
  Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'fdthis_mood', x: 30, y: 30, next: { block: { type: 'fdthis_volume' } } }] } }, workspace);
  const [mood, volume] = [workspace.getAllBlocks(true)[0]!, workspace.getAllBlocks(true)[1]!];
  const code = stage.code('JavaScript', stage.preview ? 240 : 300);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  stage.demo(1100, (i) => {
    mood.setFieldValue(['CALM', 'ENERGETIC', 'FOCUSED'][i % 3]!, 'MOOD');
    volume.setFieldValue(String((i * 3) % 11), 'VOL');
  });
  return stage.dispose;
}
