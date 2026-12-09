// serialization.registry stores extra state beside the blocks
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Edit the note, Save, Clear and Load." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true, zoom: { controls: true } }));
  Blockly.serialization.workspaces.load(program, workspace);
  const json = stage.code('Saved JSON', 320);
  let notes = 'Check the fan on Friday.';
  const name = `apser_${Math.random().toString(36).slice(2, 8)}`;
  // Page-wide registry: the name is unique to this mount and the callbacks ignore other workspaces.
  Blockly.serialization.registry.register(name, {
    priority: 10,
    save: (ws) => (ws === workspace ? { text: notes } : null),
    load: (state, ws) => { if (ws === workspace) notes = (state as { text: string }).text; },
    clear: (ws) => { if (ws === workspace) notes = ''; },
  });
  stage.onDispose(() => Blockly.serialization.registry.unregister(name));
  const show = () => {
    const s = Blockly.serialization.workspaces.save(workspace);
    json.textContent = JSON.stringify({ [name]: (s as Record<string, unknown>)[name], blocks: '...' }, null, 1);
    return s;
  };
  let saved = show();
  stage.text('Note', { value: notes, onChange: (v) => { notes = v; } });
  stage.button('Save', { onClick: () => { saved = show(); } });
  stage.button('Load', { onClick: () => { Blockly.serialization.workspaces.load(saved, workspace); stage.say('notes: ' + notes); } });
  stage.demo(1600, (i) => { notes = ['Fan check', 'Filter swap', 'Sensor reset'][i % 3]!; show(); });

  return stage.dispose;
}
