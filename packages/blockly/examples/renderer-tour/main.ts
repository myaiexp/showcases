// Renderer Tour: one program drawn by geras, thrasos and zelos in turn
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program } from './program.ts';

const RENDERERS = [
  ['thrasos', 'thrasos: the default, flat blocks with notches and tabs'],
  ['geras', 'geras: the classic look, with bevelled highlights'],
  ['zelos', 'zelos: Scratch-like round values and hexagonal booleans'],
] as const;
type Renderer = (typeof RENDERERS)[number][0];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 520, hint: 'The renderer is chosen at injection, so switching rebuilds the workspace from its saved state.' });

  // A renderer is an injection option: changing it means a new workspace. The blocks carry
  // over through serialization, so edits made in one renderer survive the switch.
  let workspace: Blockly.WorkspaceSvg | null = null;
  let state: object = program;
  function show(renderer: Renderer) {
    if (workspace) {
      state = Blockly.serialization.workspaces.save(workspace);
      stage.drop(workspace);
    }
    workspace = stage.own(
      Blockly.inject(stage.root, {
        ...stage.options,
        renderer,
        toolbox: {
          kind: 'flyoutToolbox',
          contents: [
            { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: { shadow: { type: 'math_number', fields: { NUM: 3 } } } } },
            { kind: 'block', type: 'logic_boolean' },
            { kind: 'block', type: 'math_number' },
            { kind: 'block', type: 'text' },
          ],
        },
        zoom: { startScale: stage.preview ? 0.95 : 0.9 },
      }),
    );
    Blockly.serialization.workspaces.load(state, workspace);
    stage.say(RENDERERS.find(([r]) => r === renderer)![1]);
  }
  show('thrasos');

  if (stage.preview) {
    stage.every(2600, (i) => show(RENDERERS[(i + 1) % RENDERERS.length]![0]));
  } else {
    stage.select<Renderer>('Renderer', {
      options: RENDERERS.map(([value]) => ({ label: value, value })),
      value: 'thrasos',
      onChange: show,
    });
  }

  return stage.dispose;
}
