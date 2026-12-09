// Check each block colour against white text for WCAG contrast
import * as Blockly from 'blockly';
import { program, toolbox, print } from '../../shared/sample.ts';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: "Rows under 4.5 fail the AA level." });
  const workspace = stage.own(Blockly.inject(stage.root, { ...stage.options, toolbox, trashcan: true }));
  Blockly.serialization.workspaces.load(program, workspace);
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
  };
  const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
  const rows = new Map<string, string>();
  for (const b of workspace.getAllBlocks(false)) {
    const hex = Blockly.utils.colour.parse(b.getColour());
    if (hex && !rows.has(b.type)) rows.set(b.type, `${b.type.padEnd(20)} ${hex} ${ratio(hex, '#ffffff').toFixed(2)} ${ratio(hex, '#ffffff') >= 4.5 ? 'pass' : 'FAIL'}`);
  }
  stage.code('Contrast with white text', 340).textContent = [...rows.values()].join('\n');
  stage.demo(1500, (i) => workspace.getAllBlocks(true)[i % workspace.getAllBlocks().length]?.bringToFront());

  return stage.dispose;
}
