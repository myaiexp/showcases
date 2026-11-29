// Nested data: <tr data=matrix> and <td data=(row) => row> render a 2D array as a table
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;align-items:center;justify-content:center;font:13px ui-monospace,monospace`;
  stage.show(holder);

  const rows = stage.preview ? 5 : 8;
  const cols = stage.preview ? 6 : 9;
  const table = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => 50 + 40 * Math.sin(r + c)));

  const render = (): void => {
    holder.replaceChildren(cm.html`<table ${{ style_border_collapse: 'separate', style_border_spacing: '3px' }}>
      <tbody>
        <tr ${{ data: table }}>
          <td ${{
            data: (row: number[]) => row, // evaluated with the parent row's datum
            style_width: stage.preview ? '30px' : '46px',
            style_height: stage.preview ? '20px' : '32px',
            style_text_align: 'center',
            style_border_radius: '4px',
            style_color: '#0d0f14',
            style_background: (d: number) => `hsl(${220 - d * 2}, 80%, ${35 + d * 0.35}%)`,
          }}>${(d: number) => Math.round(d)}</td>
        </tr>
      </tbody>
    </table>`);
  };

  render();
  stage.every(450, () => {
    // Drift every value, keeping it inside 0..100.
    for (const row of table) for (let c = 0; c < row.length; c++) row[c] = Math.max(0, Math.min(100, row[c]! + (Math.random() - 0.5) * 30));
    render();
  });

  return stage.dispose;
};

export default mount;
