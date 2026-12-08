// DJ Deck: wheel zoom, a minimap, a draggable loop region, cue points and a playback-rate slider on one song
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import ZoomPlugin from 'wavesurfer.js/dist/plugins/zoom.esm.js';
import MinimapPlugin from 'wavesurfer.js/dist/plugins/minimap.esm.js';
import HoverPlugin from 'wavesurfer.js/dist/plugins/hover.esm.js';
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const CUES = [0, 8, 16, 32];
const CUE_COLORS = ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#f78fb3'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scroll the wheel over the waveform to zoom. Drag the loop region; click a cue flag to jump to it.' });
  const regions = RegionsPlugin.create();
  let looping = true;
  let loop: Region | null = null;
  let cueCount = 0;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(130),
      waveColor: '#6e7fa6',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      cursorWidth: 2,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      minPxPerSec: stage.preview ? 18 : 30,
      plugins: [
        regions,
        ZoomPlugin.create({ scale: 0.4, maxZoom: 300 }),
        MinimapPlugin.create({ height: stage.px(32), waveColor: '#3b4458', progressColor: '#8a7444', overlayColor: 'rgba(255, 255, 255, 0.14)', insertPosition: 'beforebegin' }),
        HoverPlugin.create({ lineColor: '#fff3c4', labelBackground: '#222', labelColor: '#fff3c4' }),
        TimelinePlugin.create({ height: stage.px(18), style: { color: '#9aa3b5' } }),
      ],
    }),
  );

  /** A cue point is a region with no end: the plugin draws it as a flag with its label. */
  function addCue(time: number): void {
    const color = CUE_COLORS[cueCount % CUE_COLORS.length]!;
    regions.addRegion({ start: time, content: `Q${++cueCount}`, color, drag: true, resize: false });
  }

  ws.on('decode', () => {
    loop = regions.addRegion({ start: 16, end: 24, content: 'Loop', color: 'rgba(6, 214, 160, 0.22)', minLength: 1 });
    CUES.forEach(addCue);
  });

  // When playback leaves the loop region, jump back to its start.
  regions.on('region-out', (region) => {
    if (looping && region === loop) ws.setTime(region.start);
  });
  regions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    if (region !== loop) ws.setTime(region.start);
  });
  regions.on('region-updated', (region) => {
    if (region === loop) stage.say(`Loop ${region.start.toFixed(1)}s to ${region.end.toFixed(1)}s`);
  });
  ws.on('zoom', (px) => stage.info(`zoom ${Math.round(px)} px/s`));

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.button('Drop cue here', { onClick: () => addCue(ws.getCurrentTime()) });
  stage.toggle('Loop region', { checked: true, onChange: (on) => (looping = on) });
  stage.slider('Speed', {
    min: 0.5,
    max: 2,
    step: 0.05,
    value: 1,
    format: (v) => `${v.toFixed(2)}x`,
    onInput: (rate) => ws.setPlaybackRate(rate, true),
  });

  // Cards cannot scroll a wheel, so send the plugin wheel events: zoom in, then back out.
  if (stage.preview) {
    let decoded = false; // the plugin throws if a wheel event arrives before the audio is decoded
    ws.on('decode', () => (decoded = true));
    const wheel = (deltaY: number): void => {
      if (!decoded) return;
      const r = ws.getWrapper().getBoundingClientRect();
      ws.getWrapper().dispatchEvent(new WheelEvent('wheel', { deltaY, clientX: r.left + r.width * 0.5, bubbles: true, composed: true, cancelable: true }));
    };
    stage.every(120, (i) => wheel(i % 40 < 20 ? -60 : 60));
    stage.drift(ws, { speed: 2, from: 14, to: 26 });
  }
  return stage.dispose;
};

export default mount;
