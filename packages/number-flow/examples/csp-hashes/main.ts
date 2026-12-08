// Hash the styles export with SHA-256 and build a style-src header
import 'number-flow';
import { styles } from 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const NAMES = ['ssr styles', 'fallback styles', 'runtime styles'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each string is one <style> number-flow creates. A hash policy allows exactly these.' });
  const box = document.createElement('div');
  box.className = 'box';
  box.style.fontSize = stage.preview ? '10px' : '14px';
  stage.root.append(box);

  const rows = styles.map((style, i) => {
    const row = document.createElement('div');
    row.className = 'row';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = NAMES[i] ?? `style ${i}`;
    const size = document.createElement('number-flow');
    size.numberSuffix = ' chars';
    const hash = document.createElement('code');
    row.append(name, size, hash);
    box.append(row);
    size.update(0);
    return { style, size, hash, row };
  });

  // crypto.subtle gives bytes; the header wants base64.
  const sha256 = async (text: string) => {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
    return `'sha256-${btoa(String.fromCharCode(...digest))}'`;
  };

  const run = async () => {
    for (const r of rows) {
      r.size.update(0);
      r.hash.textContent = '';
    }
    await stage.wait(400);
    const sources: string[] = [];
    for (const r of rows) {
      const source = await sha256(r.style);
      sources.push(source);
      r.size.update(r.style.length);
      r.hash.textContent = source.slice(1, stage.preview ? 20 : 40) + '...';
      r.row.animate([{ background: '#24473b' }, { background: '#1a1f2a' }], { duration: 900 });
      await stage.wait(500);
    }
    stage.info(`Content-Security-Policy: style-src ${sources.join(' ')}`);
  };

  if (stage.preview) {
    stage.play(async () => {
      for (;;) {
        await run();
        await stage.wait(2600);
      }
    });
  } else {
    stage.play(run);
    stage.button('Hash again', { onClick: () => stage.play(run) });
  }

  stage.say('SHA-256 of every style number-flow injects');
  return stage.dispose;
};

export default mount;
