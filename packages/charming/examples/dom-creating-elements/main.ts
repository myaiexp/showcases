// cm.html and cm.svg: one element, a fragment of several, and an SVG
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const holder = document.createElement('div');
  holder.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#e6edf3;font:14px/1.4 system-ui,sans-serif;overflow:hidden`;
  stage.show(holder);

  const forms: { code: string; make: () => Node }[] = [
    {
      code: 'cm.html`<h1>Hello, Charming!</h1>`',
      make: () => cm.html`<h1 ${{ style_margin: '0', style_color: '#7fe7ff', style_font_size: '26px' }}>Hello, Charming!</h1>`,
    },
    {
      // Several top-level nodes are wrapped in a document fragment.
      code: 'cm.html`<h1>Hello A</h1> <h1>Hello B</h1> <h1>Hello C</h1>`',
      make: () => cm.html`
        <h1 ${{ style_margin: '0', style_color: '#ff8fab', style_font_size: '22px' }}>Hello A</h1>
        <h1 ${{ style_margin: '0', style_color: '#ffd166', style_font_size: '22px' }}>Hello B</h1>
        <h1 ${{ style_margin: '0', style_color: '#06d6a0', style_font_size: '22px' }}>Hello C</h1>
      `,
    },
    {
      code: 'cm.svg`<svg ${{ width, height }}><circle ${{ r, … }}/></svg>`',
      make: () => cm.svg`<svg ${{ width: 160, height: 70 }}>
        <circle ${{ cx: 35, cy: 35, r: 28, fill: '#4cc9f0' }}/>
        <circle ${{ cx: 80, cy: 35, r: 28, fill: '#f72585', fill_opacity: 0.7 }}/>
        <circle ${{ cx: 125, cy: 35, r: 28, fill: '#ffd166', fill_opacity: 0.7 }}/>
      </svg>`,
    },
  ];

  const code = document.createElement('code');
  code.style.cssText = 'font:12px ui-monospace,monospace;color:#9aa4b2;text-align:center;padding:0 8px';
  const out = document.createElement('div');
  out.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
  const note = document.createElement('div');
  note.style.cssText = 'font:12px ui-monospace,monospace;color:#ffd166';
  holder.append(out, code, note);

  let n = 0;
  const show = (): void => {
    const { code: src, make } = forms[n % forms.length]!;
    const node = make();
    code.textContent = src;
    note.textContent = node.nodeType === 11 ? 'returned a DocumentFragment' : `returned <${node.nodeName.toLowerCase()}>`;
    out.replaceChildren(node);
  };
  show();
  stage.every(2200, () => {
    n++;
    show();
  });

  return stage.dispose;
};

export default mount;
