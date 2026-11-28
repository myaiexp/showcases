// Project: importSVG builds items from SVG markup, and processItem sees each node and item
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="240" viewBox="0 0 300 240">
  <defs><radialGradient id="sun"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#ff7a59"/></radialGradient></defs>
  <g id="scene">
    <circle id="sun" cx="150" cy="90" r="60" fill="url(#sun)"/>
    <path id="hills" d="M0 240 L0 170 Q75 110 150 170 T300 160 L300 240 Z" fill="#3b2f6b"/>
    <rect id="hut" x="120" y="170" width="60" height="50" fill="#ffb86b" stroke="#fff" stroke-width="3"/>
    <polygon id="roof" points="110,172 150,138 190,172" fill="#ff6b8b"/>
  </g>
</svg>`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'project.importSVG(markup) returns a group; here processItem records every imported element, and the pieces are found by their ids.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const seen: string[] = [];
  const art = scope.project.importSVG(SVG, {
    expandShapes: true,
    processItem: ({ item, node }: { item: paper.Item; node: Element }) => {
      seen.push(`${node.tagName}#${node.id || '-'} → ${item.className}`);
      return item;
    },
  });
  art.fitBounds(new paper.Rectangle(80, 40, 400, 320));
  const info = readout(stage, seen.join('\n'));
  void info;
  const sun = art.getItem({ name: 'sun' });
  const base = sun?.position.clone();
  scope.view.onFrame = (event: { time: number }) => {
    if (sun && base) sun.position = base.add([0, Math.sin(event.time) * 6]);
    art.getItem({ name: 'roof' })?.rotate(0.3);
  };
  return stage.dispose;
};

export default mount;
