// hideUi plus a toolbar of our own, lit through editor.on(tool)
import { createQuickdraw, type ColorId, type ToolId } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

// The text and note tools are left out: they open a text field.
const TOOLS: { id: ToolId; glyph: string; name: string }[] = [
  { id: 'select', glyph: '↖', name: 'Select' },
  { id: 'hand', glyph: '✥', name: 'Hand' },
  { id: 'draw', glyph: '✎', name: 'Pen' },
  { id: 'highlight', glyph: '▬', name: 'Highlighter' },
  { id: 'eraser', glyph: '⌫', name: 'Eraser' },
  { id: 'arrow', glyph: '→', name: 'Arrow' },
  { id: 'line', glyph: '／', name: 'Line' },
  { id: 'geo', glyph: '▭', name: 'Shape' },
  { id: 'laser', glyph: '✦', name: 'Laser' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The bar above the board is ours, not the library’s. Pick a tool and draw.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: true, // the stock toolbar stays away; every button below is our own DOM
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;

  // Our toolbar: plain buttons that call the public API.
  const bar = document.createElement('div');
  bar.className = stage.preview ? 'tb small' : 'tb';
  const buttons = new Map<ToolId, HTMLButtonElement>();
  for (const t of TOOLS) {
    const b = document.createElement('button');
    b.textContent = t.glyph;
    b.title = t.name;
    b.addEventListener('click', () => editor.setTool(t.id), { signal: stage.signal });
    buttons.set(t.id, b);
    bar.append(b);
  }
  stage.root.append(bar);

  // The board tells us when the tool changes (a shortcut key, a finished shape), so the lit button never lies.
  const light = () => {
    for (const [id, b] of buttons) b.classList.toggle('on', id === editor.tool);
    stage.info(`editor.tool = '${editor.tool}'`);
  };
  stage.onDispose(editor.on('tool', light));
  light();

  const hand = createGhost(stage, editor);
  const click = async (id: ToolId) => {
    const b = buttons.get(id)!;
    b.classList.add('press');
    await stage.wait(170);
    b.classList.remove('press');
    b.click();
    await stage.wait(100);
  };
  const pen = (color: ColorId) => {
    editor.setSelection([]);
    editor.setStyle('color', color);
  };

  stage.play(async () => {
    do {
      editor.clearBoard();
      editor.setCamera(cameraFor(editor, { x: 0, y: -45, w: 560, h: 380 }));
      stage.say('click Pen: setTool("draw")');
      await click('draw');
      pen('light-blue');
      await hand.drag(wave(240, 20, 2).map(([x, y]) => [x + 30, y + 60] as const), { ms: 800 });
      stage.say('click Shape: setTool("geo")');
      pen('red');
      editor.setStyle('fill', 'semi');
      await click('geo');
      await hand.drag([[320, 30], [520, 130]], { ms: 500 });
      stage.say('click Arrow');
      pen('grey');
      await click('arrow');
      await hand.drag([[300, 190], [500, 230]], { ms: 450 });
      stage.say('click Highlighter');
      pen('yellow');
      await click('highlight');
      await hand.drag([[30, 130], [150, 134], [260, 128]], { ms: 500 });
      stage.say('click Eraser: wipe the squiggle');
      await click('eraser');
      await hand.drag([[40, 20], [150, 110], [270, 30], [260, 100]], { ms: 800 });
      await click('select');
      hand.hide();
      stage.say('the lit button follows editor.on("tool")');
      await stage.wait(2200);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
