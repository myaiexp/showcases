// tables.os2 usWeightClass, usWidthClass and fsSelection decoded with the Font's own lookup maps
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const NAMES: FontName[] = ['Roboto Black', 'Fira Sans', 'Scheherazade', 'Abril Fatface', 'Noto Emoji', 'Jomhuria'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The tables hold bare numbers. Font.usWeightClasses, usWidthClasses and fsSelectionValues map names to them; here they are read backwards.' });
  const g = stage.ctx;
  const fonts = await Promise.all(NAMES.map(async (n) => opentype.parse(await fontFile(n))));
  let current = 0;

  function draw() {
    stage.clear();
    const font = fonts[current]!;
    const os2 = font.tables.os2 as { usWeightClass: number; usWidthClass: number; fsSelection: number };
    const p = font.getPath('Aa', 14, stage.height * 0.4, stage.height * 0.4);
    p.fill = INK;
    p.draw(g);
    g.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    g.fillStyle = ACCENT;
    g.fillText(font.getEnglishName('fontFamily') ?? '', 14, stage.height * 0.5 + 6);

    const left = stage.width * (stage.preview ? 0.42 : 0.36);
    const w = stage.width - left - 14;
    // A scale of names with a marker for the value in the table.
    function scale(y: number, title: string, map: Record<string, number>, value: number) {
      const entries = Object.entries(map);
      const name = entries.find(([, v]) => v === value)?.[0] ?? 'unnamed';
      g.fillStyle = GUIDE;
      g.fillText(`${title} ${value} = ${name}`, left, y - 12);
      entries.forEach(([, v], i) => {
        const x = left + (i / (entries.length - 1)) * w;
        g.fillStyle = v === value ? ACCENT : '#3a4150';
        g.fillRect(x - 3, y, 6, v === value ? 16 : 10);
      });
    }
    scale(stage.height * 0.18, 'usWeightClass', font.usWeightClasses, os2.usWeightClass);
    scale(stage.height * 0.42, 'usWidthClass', font.usWidthClasses, os2.usWidthClass);

    // fsSelection is a bit field: each named bit is lit when set.
    g.fillStyle = GUIDE;
    g.fillText(`fsSelection ${os2.fsSelection} = 0b${os2.fsSelection.toString(2).padStart(10, '0')}`, left, stage.height * 0.62);
    Object.entries(font.fsSelectionValues).forEach(([name, bit], i) => {
      const on = (os2.fsSelection & bit) !== 0;
      const x = left + (i % 2) * (w / 2);
      const y = stage.height * 0.68 + Math.floor(i / 2) * (stage.preview ? 15 : 20);
      g.fillStyle = on ? ACCENT : '#4a5263';
      g.fillText(`${on ? '■' : '□'} ${name}`, x, y);
    });
  }

  draw();
  stage.every(1800, () => {
    if (!stage.preview) return;
    current = (current + 1) % fonts.length;
    draw();
  });
  stage.select('Font', { options: NAMES.map((n, i) => ({ label: n, value: i })), value: 0, onChange: (v) => { current = v; draw(); } });
  return stage.dispose;
};

export default mount;
