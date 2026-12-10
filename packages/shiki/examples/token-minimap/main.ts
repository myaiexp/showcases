// codeToTokens gives every token's colour and offset; a canvas turns them into a VS Code-style minimap
import { codeToTokens } from 'shiki';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { source } from './source.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Scroll the code, or click and drag on the minimap.' });

  // One call: lines of tokens, each with content and colour, plus the theme's fg and bg.
  const { tokens, bg, fg } = await codeToTokens(source, { lang: 'ts', theme: 'tokyo-night' });
  if (stage.disposed) return stage.dispose;

  const row = stage.pane('tm-row');
  const code = stage.pane('tm-code', row);
  const map = document.createElement('canvas');
  map.className = 'tm-map';
  row.append(map);
  row.style.background = bg ?? '';

  // The code pane: plain spans coloured from the same tokens.
  const pre = document.createElement('pre');
  pre.style.color = fg ?? '';
  for (const line of tokens) {
    const div = document.createElement('div');
    for (const token of line) {
      const span = document.createElement('span');
      span.textContent = token.content;
      span.style.color = token.color ?? '';
      div.append(span);
    }
    div.append('\n');
    pre.append(div);
  }
  code.append(pre);

  // The minimap: each token a bar 1 px per character, 2 px per line.
  const scale = stage.preview ? 1.4 : 2;
  const longest = Math.max(...source.split('\n').map((l) => l.length));
  map.width = Math.ceil(longest * (scale / 2) + 8);
  map.height = Math.ceil(tokens.length * scale) + 4;
  const g = map.getContext('2d')!;
  const drawMap = () => {
    g.clearRect(0, 0, map.width, map.height);
    tokens.forEach((line, y) => {
      let x = 0;
      for (const token of line) {
        const w = token.content.length * (scale / 2);
        if (token.content.trim()) {
          g.fillStyle = token.color ?? fg ?? '#888';
          g.globalAlpha = 0.85;
          g.fillRect(4 + x, 2 + y * scale, w, scale * 0.7);
        }
        x += w;
      }
    });
    // The visible window, as a translucent slider.
    const lineH = pre.scrollHeight / tokens.length;
    const top = (code.scrollTop / lineH) * scale;
    const height = (code.clientHeight / lineH) * scale;
    g.globalAlpha = 0.18;
    g.fillStyle = '#c0caf5';
    g.fillRect(0, 2 + top, map.width, height);
    g.globalAlpha = 1;
  };
  code.addEventListener('scroll', drawMap, { signal: stage.signal });

  const seek = (e: PointerEvent) => {
    const y = (e.offsetY / map.clientHeight) * map.height;
    code.scrollTop = (y / scale) * (pre.scrollHeight / tokens.length) - code.clientHeight / 2;
  };
  map.addEventListener('pointerdown', (e) => {
    map.setPointerCapture(e.pointerId);
    seek(e);
  }, { signal: stage.signal });
  map.addEventListener('pointermove', (e) => {
    if (map.hasPointerCapture(e.pointerId)) seek(e);
  }, { signal: stage.signal });
  drawMap();

  const count = tokens.reduce((n, line) => n + line.length, 0);
  stage.say(`${tokens.length} lines, ${count} tokens: the same array paints the code and the minimap.`);

  if (stage.preview) {
    // Cards scroll down and back on their own.
    let dir = 1;
    stage.frame(() => {
      code.scrollTop += dir * 0.6;
      if (code.scrollTop + code.clientHeight >= code.scrollHeight - 1) dir = -1;
      else if (code.scrollTop <= 0) dir = 1;
      drawMap();
    });
  }

  return stage.dispose;
};

export default mount;
