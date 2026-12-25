// Inspecting a FIGfont: header metadata, one FIGcharacter's rows and a render plan from planText()
import { textmode } from 'textmode.js';
import { FigletPlugin } from 'textmode.figlet.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { blockFont } from '../../shared/figfont.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Everything on screen is read from the TextmodeFigFont object, not from the drawing calls.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FigletPlugin] }));
  const font = t.parseFigFont('block', blockFont({ rows: stage.preview ? 5 : 7, cols: stage.preview ? 5 : 8 }));
  t.figFont(font);

  let letter = 'G';
  stage.text('Character', { value: letter, onChange: (v) => (letter = v.slice(0, 1) || 'A'), size: 3 });
  if (stage.preview) stage.every(900, (i) => (letter = 'FIGLET'[i % 6]!));

  t.draw(() => {
    t.background(8, 10, 26);
    const left = -Math.floor(t.grid!.cols / 2) + 1;
    const top = -Math.floor(t.grid!.rows / 2) + 1;
    t.printAlign('left', 'top');
    const active = t.figFont()!;
    const info = [
      `name: ${active.name}`,
      `height: ${active.height}  baseline: ${active.baseline}`,
      `hardblank: ${active.hardblank}  layout: ${active.defaultLayout}`,
      `direction: ${active.defaultPrintDirection}`,
    ];
    t.charColor(140, 200, 255);
    info.forEach((line, i) => t.print(line, left, top + i, { markup: false }));

    // getCharacter() gives the glyph's rows with the endmarks already removed.
    const fig = active.getCharacter(letter);
    t.charColor(255, 210, 120);
    fig?.lines.forEach((line, i) => t.print(line.replaceAll(active.hardblank, ' '), left, top + 5 + i, { markup: false }));
    // planText() lays text out without drawing it and lists every cell.
    const plan = active.planText(letter + letter);
    t.charColor(150, 255, 190);
    t.print(`"${letter}": width ${fig?.width}, code ${fig?.code}`, left, top + 5 + active.height + 1, { markup: false });
    t.print(`planText("${letter + letter}"): ${plan.cells.length} cells, ${plan.cols}x${plan.rows}`, left, top + 6 + active.height + 1, { markup: false });
  });

  return stage.dispose;
};

export default mount;
