// Full-view extras for the Lottie JSON examples: the JSON text and a play/scrub bar
import type { DotLottie } from '@lottiefiles/dotlottie-web';
import { button, codeBlock, slider } from './controls.ts';
import type { Stage } from './stage.ts';

/** Shows the animation's JSON under the canvas, and a pause button plus frame slider (full view only). */
export function inspect(stage: Stage, dotLottie: DotLottie, json: unknown, maxLines = 400): void {
  if (stage.preview) return;
  let paused = false;
  const range = slider(stage, 'frame', 0, 120, 1, 0, (frame) => {
    paused = true;
    dotLottie.pause();
    dotLottie.setFrame(frame);
  });
  button(stage, 'play / pause', () => {
    paused = !paused;
    if (paused) dotLottie.pause();
    else dotLottie.play();
  });
  dotLottie.addEventListener('load', () => {
    if (range) range.max = String(Math.floor(dotLottie.totalFrames - 1));
  });
  dotLottie.addEventListener('frame', ({ currentFrame }) => {
    if (range && !paused) range.value = String(Math.round(currentFrame));
  });
  codeBlock(stage, JSON.stringify(json, null, 1).split('\n').slice(0, maxLines).join('\n'));
}
