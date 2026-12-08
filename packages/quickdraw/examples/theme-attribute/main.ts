// data-qd-theme on the container drives CSS chrome around the board
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'The frame and its badge are CSS keyed on [data-qd-theme]. Flip the theme here or in the ⋮ menu and they follow.',
  });
  const container = stage.pane();
  const board = stage.own(
    createQuickdraw({
      container,
      theme: 'light',
      grid: 'dots',
      hideUi: stage.preview,
      watermark: !stage.preview,
    }),
  );
  const { editor } = board;
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: -10, y: -10, w: 660, h: 400 }, 0.08));
  editor.setTool('select');

  // Our chrome: an empty overlay element inside the container. Everything about how it
  // looks lives in style.css under [data-qd-theme='light'] and [data-qd-theme='dark'].
  const chrome = document.createElement('div');
  chrome.className = 'chrome';
  container.append(chrome);
  stage.onDispose(() => chrome.remove());
  // A card gets a thinner frame: the class goes on an ancestor of the chrome.
  if (stage.preview) stage.root.classList.add('small');

  const report = () => stage.info(`container.dataset.qdTheme = '${container.dataset.qdTheme}'   editor.theme.id = '${editor.theme.id}'`);
  stage.onDispose(editor.on('theme', report));
  report();
  stage.button('setTheme("light")', { onClick: () => editor.setTheme('light') });
  stage.button('setTheme("dark")', { onClick: () => editor.setTheme('dark') });

  stage.play(async () => {
    if (!stage.preview) return;
    for (;;) {
      await stage.wait(1900);
      editor.setTheme(editor.theme.id === 'light' ? 'dark' : 'light');
      stage.say(`setTheme('${editor.theme.id}') -> the frame follows`);
    }
  });

  return stage.dispose;
};

export default mount;
