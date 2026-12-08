// A bare Editor with no toolbar, plus buildWatermark for the corner mark
import '@quickdrawjs/core/quickdraw.css';
import { Editor, buildWatermark } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { loops, sampleBoard, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No createQuickdraw, no toolbar: an Editor on a div, and the mark added or removed by hand.' });
  const container = stage.pane();

  // The editor on its own: no toolbar, no menu, no mark. Hosts bring their own chrome.
  const editor = stage.own(new Editor({ container, theme: 'dark', grid: 'dots' }));
  // createQuickdraw also sets this attribute, which the stylesheet reads for dark chrome (the mark's colour).
  container.dataset.qdTheme = editor.theme.id;
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 380 }));
  const hand = createGhost(stage, editor);

  let mark: HTMLAnchorElement | null = null;
  const setMark = (on: boolean) => {
    if (on && !mark) mark = buildWatermark(editor); // appends the link to editor.container and returns it
    if (!on && mark) {
      mark.remove(); // remove it again the same way
      mark = null;
    }
    stage.say(on ? 'buildWatermark(editor): the mark is back' : 'mark.remove(): gone');
    stage.info(`const mark = buildWatermark(editor)   // <a class="qd-watermark"> in editor.container\nmark is ${mark ? 'attached' : 'removed'}`);
    toggle?.set(on);
  };
  stage.onDispose(() => mark?.remove());
  const toggle = stage.toggle('Corner mark', { checked: true, onChange: setMark });
  setMark(true);

  stage.play(async () => {
    do {
      editor.setTool('draw');
      await hand.drag(wave(300, 18, 3).map(([x, y]) => [x + 170, y + 45] as const), { ms: 1000 });
      await hand.drag(loops(260, 34, 3).map(([x, y]) => [x + 340, y + 350] as const), { ms: 1000 });
      hand.hide();
      if (stage.preview) {
        await stage.wait(1500);
        setMark(false);
        await stage.wait(1800);
        setMark(true);
        await stage.wait(1200);
        editor.store.undo();
        editor.store.undo();
        await stage.wait(500);
      }
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
