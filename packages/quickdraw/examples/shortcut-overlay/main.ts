// The ? key asks the toolbar UI to list every shortcut, and Esc puts it away
import { createQuickdraw } from '@quickdrawjs/core';
import type { Mount } from '@/types.ts';
import { cameraFor } from '../../shared/camera.ts';
import { createGhost } from '../../shared/ghost.ts';
import { sampleBoard } from '../../shared/sample.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the board and press ? for the list, ? or Esc to close it. The button below does what the key does.' });
  const board = stage.own(
    createQuickdraw({
      container: stage.pane(),
      theme: 'dark',
      grid: 'dots',
      hideUi: false, // the overlay belongs to the toolbar UI, so it needs the UI built and visible, even in a card
      watermark: false,
    }),
  );
  const { editor } = board;
  const hand = createGhost(stage, editor);
  for (const rec of sampleBoard()) editor.store.put(rec, 'remote');
  editor.setCamera(cameraFor(editor, { x: 0, y: 0, w: 640, h: 380 }));

  // The editor only announces "help"; the UI listens and toggles the panel. Esc closes it inside the UI, with no event.
  let events = 0;
  stage.onDispose(
    editor.on('help', () => {
      events++;
      stage.info(`editor.on('help') fired ${events}×\n? on the board → the editor emits 'help' → the UI toggles the list`);
    }),
  );
  stage.button('Show shortcuts', { onClick: () => editor.emit('help') });

  stage.play(async () => {
    do {
      stage.say('press ?');
      await hand.key('?', { shift: true, label: '?' });
      stage.say('every shortcut, listed on the board');
      await stage.wait(3200);
      stage.say('press Esc');
      await hand.key('Escape');
      await stage.wait(1500);
    } while (stage.preview);
  });

  return stage.dispose;
};

export default mount;
