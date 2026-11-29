// Poster: an image painted in code is shown until the first play
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

/** A 1920 × 1080 title card painted on a canvas, as a data: URL. */
function paintPoster(): string {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 });
  const g = canvas.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 1920, 1080);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(1, '#be185d');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1920, 1080);
  g.fillStyle = '#fff';
  g.font = '800 170px system-ui, sans-serif';
  g.fillText('Six seconds', 160, 520);
  g.font = '64px system-ui, sans-serif';
  g.fillText('a timecode film · poster frame', 170, 640);
  return canvas.toDataURL('image/png');
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The poster stays up until you press play.' });
  const poster = paintPoster();
  // paused: no autoplay, so the poster is what the reader sees first.
  let player = await stage.play(composition, { paused: true, attrs: { poster } });
  button(stage, 'Reload with poster', async () => {
    player = await stage.play(composition, { paused: true, attrs: { poster } });
  });
  // A card cannot be clicked: it alternates between playing and reloading onto the poster.
  if (stage.preview) {
    stage.every(3000, () => {
      if (player.paused) player.play();
      else void stage.play(composition, { paused: true, attrs: { poster } }).then((p) => (player = p));
    });
  }
  return stage.dispose;
};

export default mount;
