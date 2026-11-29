// renderConfig.autoResize vs calling resize() by hand
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, checkbox, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, width: 560, hint: 'With autoResize off, the pixels stay as they were until resize().' });
  const data = await lottieJson('dancing-star');
  const auto = !stage.preview;
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, renderConfig: { autoResize: auto, devicePixelRatio: 1 } }));
  const label = caption(stage, '');
  const pixels = (): string => `canvas ${stage.canvas.width}×${stage.canvas.height}px · CSS ${stage.canvas.clientWidth}px`;

  // Narrow the canvas by giving it a fixed CSS width inside the frame.
  const setWidth = (w: number): void => {
    stage.canvas.style.flex = 'none';
    stage.canvas.style.width = `${w}px`;
    stage.after(120, () => (label.textContent = `autoResize ${dotLottie.renderConfig.autoResize} · ${pixels()}`));
  };
  slider(stage, 'width', 60, stage.width, 10, stage.width, setWidth, (v) => `${v}px`);
  checkbox(stage, 'autoResize', auto, (v) => dotLottie.setRenderConfig({ ...dotLottie.renderConfig, autoResize: v }));
  button(stage, 'resize()', () => {
    dotLottie.resize();
    label.textContent = `resize() · ${pixels()}`;
  });

  if (stage.preview) {
    // Cards never resize by themselves: narrow the canvas, then call resize() by hand.
    stage.repeat(async () => {
      setWidth(stage.width);
      await stage.wait(1500);
      setWidth(110);
      await stage.wait(1500);
      dotLottie.resize();
      label.textContent = `resize() · ${pixels()}`;
      await stage.wait(1500);
    }, 0);
  }
  return stage.dispose;
};

export default mount;
