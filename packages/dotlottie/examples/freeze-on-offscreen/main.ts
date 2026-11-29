// renderConfig.freezeOnOffscreen: only the visible players draw
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, hint: 'Scroll the strip: players leaving the view freeze.' });
  const data = await lottieJson('ripple-loading');
  const label = caption(stage, '');

  // A scroller inside the frame, holding the stage canvas and seven more.
  const scroller = document.createElement('div');
  scroller.style.cssText = 'position:absolute;inset:0;overflow-y:auto;display:flex;flex-direction:column';
  stage.frame.append(scroller);
  const canvases = [stage.canvas];
  for (let i = 1; i < 8; i++) canvases.push(document.createElement('canvas'));
  for (const c of canvases) {
    c.style.cssText = 'display:block;flex:none;width:100%;height:150px';
    scroller.append(c);
  }
  const players = canvases.map((canvas) =>
    stage.own(new DotLottie({ canvas, data, loop: true, autoplay: true, renderConfig: { freezeOnOffscreen: true } })),
  );

  const count = (): void => {
    const frozen = players.filter((p) => p.isFrozen).length;
    label.textContent = `${players.length - frozen} drawing · ${frozen} frozen`;
  };
  for (const p of players) {
    p.addEventListener('freeze', count);
    p.addEventListener('unfreeze', count);
  }
  stage.every(500, count);
  checkbox(stage, 'freezeOnOffscreen', true, (on) => {
    for (const p of players) {
      p.setRenderConfig({ ...p.renderConfig, freezeOnOffscreen: on });
      if (!on) p.unfreeze();
    }
  });

  if (stage.preview) {
    let t = 0;
    stage.every(40, () => {
      t += 0.02;
      scroller.scrollTop = (Math.sin(t) * 0.5 + 0.5) * (scroller.scrollHeight - scroller.clientHeight);
    });
  }
  return stage.dispose;
};

export default mount;
