// engine.exportSVG(): toSVG plus the fonts embedded, offered as a download behind a button
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The star has no pen strokes in Caveat, so the file draws it as text in the full font. exportSVG embeds that font; toSVG only names it.' });
  const live = stage.pane({ label: 'canvas' });
  live.style.fontSize = stage.preview ? '30px' : '64px';
  const engine = stage.own(
    new TegakiEngine(live, { text: 'Take it home ★', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.5 } }),
  );

  // A card has no button, and exportSVG fetches the font: the card only shows the canvas.
  if (stage.preview) {
    stage.say('engine.exportSVG() embeds the fonts (full view)');
    return stage.dispose;
  }

  const filePane = stage.pane({ label: 'exportSVG()' });
  filePane.style.cssText += ';height:100%;display:flex;align-items:center;justify-content:center;padding:6px';
  const img = document.createElement('img');
  img.style.cssText = 'max-width:100%;max-height:100%';
  filePane.append(img);

  let url: string | null = null;
  const link = stage.own(document.createElement('a'));
  link.style.cssText = 'font-size:13px;color:var(--accent)';
  link.hidden = true;
  stage.bar?.append(link);

  const button = stage.button('exportSVG()', {
    onClick: async () => {
      if (button) button.disabled = true;
      stage.say('exporting…');
      try {
        const plain = engine.toSVG({ loop: true });
        const full = await engine.exportSVG({ loop: true }); // a string, with the fonts as data: URIs
        const next = URL.createObjectURL(new Blob([full], { type: 'image/svg+xml' }));
        img.src = next;
        link.href = next;
        link.download = 'take-it-home.svg';
        link.textContent = `Download take-it-home.svg (${Math.round(full.length / 1024)} KB)`;
        link.hidden = false;
        if (url) URL.revokeObjectURL(url);
        url = next;
        stage.info(`toSVG():     ${plain.length} characters, fonts only named\nexportSVG(): ${full.length} characters, fonts embedded`);
        stage.say('The file on the right is self-contained.');
      } catch (err) {
        stage.say(`export failed: ${String(err)}`);
      } finally {
        if (button && !stage.disposed) button.disabled = false;
      }
    },
  });
  stage.onDispose(() => url && URL.revokeObjectURL(url));

  stage.say('Press the button: await engine.exportSVG({ loop: true })');
  return stage.dispose;
};

export default mount;
