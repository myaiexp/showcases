// A wall of players sharing one WASM renderer, each on its own canvas
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { lottieJson, type JsonAsset } from '../../shared/assets.ts';

const ART: JsonAsset[] = [
  'hamster', 'walker', 'dragon', 'celebrate', 'growup', 'lolo-walk',
  'cat-loader', 'day-to-night', 'dodecahedron', 'morphing-anim', 'snail', 'confetti2',
];

const mount: Mount = async (el, ctx) => {
  const count = ctx.preview ? 6 : 12;
  const stage = createStage(el, ctx, { height: 460, width: 720, canvases: count, hint: 'Every tile is a separate DotLottie on its own canvas; the WASM module is compiled once and shared.' });
  // Lay the canvases out as a grid instead of the stage's single row.
  stage.frame.style.display = 'grid';
  stage.frame.style.gridTemplateColumns = `repeat(${ctx.preview ? 3 : 4}, minmax(0, 1fr))`;
  stage.frame.style.gridTemplateRows = `repeat(${ctx.preview ? 2 : 3}, minmax(0, 1fr))`;
  stage.frame.style.padding = ctx.preview ? '4px' : '10px';
  stage.frame.style.boxSizing = 'border-box';
  for (const canvas of stage.canvases) canvas.style.cssText = 'display:block;width:100%;height:100%;min-height:0';

  const data = await Promise.all(ART.slice(0, count).map((name) => lottieJson(name)));
  const players = stage.canvases.map((canvas, i) =>
    stage.own(
      new DotLottie({
        canvas,
        data: data[i]!,
        autoplay: true,
        loop: true,
        // Many small players: render whole frames only, at 1× pixels.
        useFrameInterpolation: false,
        renderConfig: { devicePixelRatio: 1 },
        // Stagger the speeds a little so the wall never moves in lockstep.
        speed: 0.8 + (i % 4) * 0.15,
      }),
    ),
  );

  const label = caption(stage);
  stage.every(500, () => {
    const playing = players.filter((p) => p.isPlaying).length;
    label.textContent = `${playing}/${players.length} playing`;
  });
  checkbox(stage, 'frame interpolation', false, (on) => players.forEach((p) => p.setUseFrameInterpolation(on)));
  checkbox(stage, 'bounce', false, (on) => players.forEach((p) => p.setMode(on ? 'bounce' : 'forward')));
  return stage.dispose;
};

export default mount;
