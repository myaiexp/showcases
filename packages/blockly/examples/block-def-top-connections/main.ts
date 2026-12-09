// Hat, stack, cap and value blocks: which top-level connections each one has
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

Blockly.defineBlocksWithJsonArray([
  // Only a next connection: nothing can sit above it, so it starts a script.
  { type: 'bdtc_when_clicked', message0: 'when the button is clicked', nextStatement: null, colour: 45 },
  // Previous and next: a block in the middle of a stack.
  { type: 'bdtc_say', message0: 'say %1', args0: [{ type: 'input_value', name: 'TEXT', check: 'String' }], previousStatement: null, nextStatement: null, colour: 260 },
  // Only a previous connection: it ends the stack.
  { type: 'bdtc_stop', message0: 'stop all scripts', previousStatement: null, colour: 0 },
  // An output connection: a value that plugs into an input.
  { type: 'bdtc_username', message0: 'player name', output: 'String', colour: 160 },
]);

javascriptGenerator.forBlock['bdtc_when_clicked'] = () => ''; // the hat itself adds nothing; its stack follows
javascriptGenerator.forBlock['bdtc_say'] = (block, gen) => `say(${gen.valueToCode(block, 'TEXT', Order.NONE) || "''"});\n`;
javascriptGenerator.forBlock['bdtc_stop'] = () => 'stopAll();\n';
javascriptGenerator.forBlock['bdtc_username'] = () => ['player.name', Order.MEMBER];

const state = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'bdtc_when_clicked',
        x: 20,
        y: 20,
        next: {
          block: {
            type: 'bdtc_say',
            inputs: { TEXT: { block: { type: 'bdtc_username' } } },
            next: { block: { type: 'bdtc_say', inputs: { TEXT: { shadow: { type: 'text', fields: { TEXT: 'game over' } } } }, next: { block: { type: 'bdtc_stop' } } } },
          },
        },
      },
    ],
  },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Try putting a block above the hat, or below the stop cap: they will not connect.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      toolbox: stage.preview ? undefined : { kind: 'flyoutToolbox', contents: ['bdtc_when_clicked', 'bdtc_say', 'bdtc_stop', 'bdtc_username'].map((type) => ({ kind: 'block', type })) },
    }),
  );
  Blockly.serialization.workspaces.load(state, workspace);
  const code = stage.code('JavaScript', stage.preview ? 220 : 280);
  const update = () => (code.textContent = javascriptGenerator.workspaceToCode(workspace));
  workspace.addChangeListener((e) => !e.isUiEvent && update());
  update();
  // Cards: pull the stop cap off and put it back, so the previous connection is visible.
  stage.demo(1600, (i) => {
    const stop = workspace.getAllBlocks().find((b) => b.type === 'bdtc_stop')!;
    const say = workspace.getAllBlocks().filter((b) => b.type === 'bdtc_say')[1]!;
    if (i % 2 === 0) stop.unplug();
    else say.nextConnection!.connect(stop.previousConnection!);
    if (i % 2 === 0) stop.moveBy(90, 70);
  });
  return stage.dispose;
}
