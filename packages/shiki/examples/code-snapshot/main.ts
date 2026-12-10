// codeToTokens painted onto a canvas as a shareable code image: window, colours, italics and all
import { bundledThemesInfo, codeToTokens } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const code = `const palette = ['#ff6b6b', '#feca57', '#48dbfb']

/** Mix two hex colours, t from 0 to 1 */
export function mix(a: string, b: string, t = 0.5) {
  const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b)
  return hex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t)
}`;

const picks = ['catppuccin-mocha', 'rose-pine-dawn', 'synthwave-84', 'everforest-light', 'kanagawa-wave', 'material-theme-palenight'];
// fontStyle is a bit set: 1 italic, 2 bold, 4 underline.
const ITALIC = 1;
const BOLD = 2;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const canvas = document.createElement('canvas');
  canvas.className = 'cs-canvas';
  stage.pane('cs-frame').append(canvas);
  const g = canvas.getContext('2d')!;

  let theme = picks[0]!;
  const paint = async () => {
    const { tokens, bg, fg } = await codeToTokens(code, { lang: 'ts', theme });
    if (stage.disposed) return;
    const size = 15;
    const lineH = size * 1.6;
    const font = (style = 0) =>
      `${style & ITALIC ? 'italic ' : ''}${style & BOLD ? '700' : '400'} ${size}px ui-monospace, Menlo, Consolas, monospace`;
    g.font = font();
    const charW = g.measureText('M').width;
    const cols = Math.max(...code.split('\n').map((l) => l.length));
    const pad = 28;
    const w = Math.ceil(cols * charW + pad * 2);
    const h = Math.ceil(tokens.length * lineH + pad * 2 + 30);
    const outer = 40;
    canvas.width = w + outer * 2;
    canvas.height = h + outer * 2;

    // Backdrop and window, coloured from the theme's own fg and bg.
    const grad = g.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#7f5af0');
    grad.addColorStop(1, '#2cb67d');
    g.fillStyle = grad;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.shadowColor = '#0008';
    g.shadowBlur = 30;
    g.fillStyle = bg ?? '#1e1e1e';
    g.beginPath();
    g.roundRect(outer, outer, w, h, 12);
    g.fill();
    g.shadowBlur = 0;
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(outer + 22 + i * 20, outer + 20, 6, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = fg ?? '#ccc';
    g.globalAlpha = 0.5;
    g.font = font();
    g.fillText(theme, outer + w - pad - g.measureText(theme).width, outer + 25);
    g.globalAlpha = 1;

    // The code: each token at its column, in its colour and font style.
    g.textBaseline = 'top';
    tokens.forEach((line, row) => {
      let col = 0;
      for (const token of line) {
        g.font = font(token.fontStyle ?? 0);
        g.fillStyle = token.color ?? fg ?? '#ccc';
        g.fillText(token.content, outer + pad + col * charW, outer + pad + 30 + row * lineH);
        col += token.content.length;
      }
    });
    g.textBaseline = 'alphabetic';
    stage.say(`Drawn with fillText from ${tokens.flat().length} tokens in ${theme}.`);
  };

  stage.select('Theme', {
    options: bundledThemesInfo.map((t) => ({ value: t.id, label: t.displayName })),
    value: theme,
    onChange: (id) => {
      theme = id;
      void paint();
    },
  });
  stage.button('Save PNG', {
    onClick: () => {
      const a = document.createElement('a');
      a.download = `code-${theme}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    },
  });
  await paint();
  if (stage.preview) {
    let i = 0;
    stage.every(1800, () => {
      theme = picks[++i % picks.length]!;
      void paint();
    });
  }

  return stage.dispose;
};

export default mount;
