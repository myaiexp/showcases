// Container Element: the container option takes an element you hold, and setOptions can move the waveform to another
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Two boxes made in code; setOptions({ container }) moves the same waveform from one to the other.' });

  // Hold the elements yourself: no selector, no document.querySelector.
  const boxes = ['Box A', 'Box B'].map((name) => {
    const box = document.createElement('div');
    box.style.cssText = `border:1px dashed #5a6378;border-radius:6px;padding:4px;min-height:${stage.px(70)}px;position:relative`;
    const tag = document.createElement('div');
    tag.textContent = name;
    tag.style.cssText = 'font:10px ui-monospace,monospace;color:#8b93a7;margin-bottom:2px';
    box.append(tag);
    stage.pane().append(box);
    return box;
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: boxes[0]!,
      url: stage.audio('beat'),
      height: stage.px(60),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 3,
      barGap: 1,
    }),
  );

  let at = 0;
  const move = (): void => {
    at = 1 - at;
    ws.setOptions({ container: boxes[at]! });
    stage.say(`The waveform now lives in ${at ? 'Box B' : 'Box A'}`);
    stage.info(`ws.setOptions({ container: boxes[${at}] })\nshadow root host: ${ws.getWrapper().getRootNode() instanceof ShadowRoot ? 'inside a ShadowRoot' : 'light DOM'}`);
  };
  stage.button('Move to the other box', { onClick: move });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws);
  stage.every(2600, move);
  stage.say('container: an HTMLElement');
  return stage.dispose;
};

export default mount;
