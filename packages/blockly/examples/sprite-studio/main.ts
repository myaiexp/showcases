// Sprite Studio: draw frames in bitmap fields and watch the sprites animate
import * as Blockly from 'blockly';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { program, spriteGenerator, toolbox } from './blocks.ts';

type Sprite = { id: string; name: string; fps: number; colour: string; frames: number[][][] };

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { height: 580, hint: 'Click a frame to paint its pixels, change the colour or speed, or stack another frame on.' });
  const workspace = stage.own(
    Blockly.inject(stage.root, {
      ...stage.options,
      // Cards have no pointer input, so they leave the toolbox out.
      toolbox: stage.preview ? undefined : toolbox,
      zoom: { startScale: stage.preview ? 0.8 : 0.9 },
      trashcan: !stage.preview,
    }),
  );
  Blockly.serialization.workspaces.load(program, workspace);

  const size = stage.preview ? 240 : 300;
  const canvas = document.createElement('canvas');
  canvas.width = size * 2;
  canvas.height = size * 2;
  canvas.style.width = `${size}px`;
  stage.aside(size + 20).append(canvas);
  const g = canvas.getContext('2d')!;

  // Every change regenerates the sprite list from the blocks.
  let sprites: Sprite[] = [];
  function compile() {
    const tops = workspace.getTopBlocks(true).filter((b) => b.type === 'sprite_studio_animation');
    sprites = JSON.parse(`[${tops.map((b) => spriteGenerator.blockToCode(b)).join(',')}]`) as Sprite[];
  }
  workspace.addChangeListener((e) => {
    if (!e.isUiEvent) compile();
  });
  compile();

  stage.frame((t) => {
    g.fillStyle = '#0b0d12';
    g.fillRect(0, 0, canvas.width, canvas.height);
    const slot = canvas.height / Math.max(1, sprites.length);
    sprites.forEach((s, i) => {
      const pixels = s.frames[Math.floor((t / 1000) * s.fps) % Math.max(1, s.frames.length)] ?? [];
      const px = Math.min(canvas.width / 12, slot / 10);
      const ox = (canvas.width - px * 10) / 2;
      const oy = i * slot + (slot - px * 8) / 2;
      g.fillStyle = s.colour;
      pixels.forEach((row, y) => row.forEach((on, x) => on && g.fillRect(ox + x * px, oy + y * px, px - 2, px - 2)));
      g.font = `${Math.round(px * 0.8)}px ui-monospace, monospace`;
      g.fillText(`${s.name} · ${s.frames.length} frames · ${s.fps} fps`, 12, oy + px * 8 + px * 0.9);
    });
  });

  if (stage.preview) {
    // Cards repaint the invader's first frame a pixel at a time and cycle its colour.
    const colours = ['#33ff99', '#ffcc33', '#38bdf8', '#c084fc'];
    stage.every(700, (i) => {
      const first = workspace.getBlockById('invader')?.getInputTargetBlock('FRAMES');
      const pixels = structuredClone(first?.getFieldValue('PIXELS') as number[][] | undefined);
      if (!first || !pixels) return;
      const x = i % 10;
      pixels[7]![x] = pixels[7]![x] ? 0 : 1;
      first.setFieldValue(pixels, 'PIXELS');
      if (i % 6 === 0) workspace.getBlockById('invader')?.setFieldValue(colours[(i / 6) % colours.length], 'COLOUR');
    });
  }

  return stage.dispose;
}
