// ui.setHidden and ui.setOptions change the stock toolbar live
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { sampleBoard, wave } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Open the ⋮ board menu, flip the switches below, then open it again: the theme and grid rows come and go.',
  });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      // Unlike most cards this one keeps the toolbar: it is the subject.
      hideUi: false,
      watermark: !stage.preview,
    }),
  );
  const { editor, ui } = board;
  const recs = sampleBoard();
  const reset = () => editor.store.loadSnapshot({ document: { store: Object.fromEntries(recs.map((r) => [r.id, r])) } }, 'remote');
  reset();
  // The dock sits along the bottom edge, so leave room under the drawing.
  editor.setCamera(cameraFor(editor, { x: -10, y: -10, w: 660, h: stage.preview ? 520 : 470 }, 0.03));
  editor.setTool('select');
  const hand = createGhost(stage, editor);

  // The dock covers the bottom of a card, where the caption normally goes, so the card gets its own line on top.
  let say = (text: string) => stage.say(text);
  if (stage.preview) {
    const line = document.createElement('div');
    line.style.cssText = `position:absolute;left:6px;right:6px;top:4px;z-index:40;pointer-events:none;color:#f4f1e8;
      font:11px/1.3 ui-monospace,monospace;text-shadow:0 0 3px #000,0 0 3px #000,0 0 2px #000`;
    stage.root.append(line);
    say = (text) => {
      line.textContent = text;
    };
  }

  const state = { hidden: false, themeToggle: true, gridControl: true };
  const report = () =>
    stage.info(
      `ui.setHidden(${state.hidden})\nui.setOptions({ themeToggle: ${state.themeToggle}, gridControl: ${state.gridControl} })`,
    );
  const setHidden = (hidden: boolean) => {
    state.hidden = hidden;
    ui.setHidden(hidden);
    report();
  };
  stage.toggle('hide the toolbar', { checked: false, onChange: setHidden });
  stage.toggle('theme switch in ⋮ menu', {
    checked: true,
    onChange: (on) => {
      state.themeToggle = on;
      ui.setOptions({ themeToggle: on });
      report();
    },
  });
  stage.toggle('grid switch in ⋮ menu', {
    checked: true,
    onChange: (on) => {
      state.gridControl = on;
      ui.setOptions({ gridControl: on });
      report();
    },
  });
  report();

  stage.play(async () => {
    if (!stage.preview) return;
    for (;;) {
      say('toolbar shown');
      setHidden(false);
      await stage.wait(1500);
      say('ui.setHidden(true)');
      setHidden(true);
      await stage.wait(900);
      say('hidden, the board still takes ink');
      editor.setTool('draw');
      await hand.drag(wave(300, 20, 2).map(([x, y]) => [x + 150, y + 420] as const), { ms: 1100 });
      hand.hide();
      editor.setTool('select');
      await stage.wait(700);
      say('ui.setHidden(false)');
      setHidden(false);
      await stage.wait(1500);
      reset();
    }
  });

  return stage.dispose;
};

export default mount;
