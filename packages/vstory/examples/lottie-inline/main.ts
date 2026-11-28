// A Lottie character with its animation JSON written inline: a dot pulsing in a ring
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { useExternal } from '../../shared/comp-external.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const still = (v: number | number[]) => ({ a: 0, k: v });
const ease = { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } };
const ellipse = (size: number, c: number[], stroke = 0) => ({
  ty: 'gr',
  nm: 'group',
  it: [
    { ty: 'el', d: 1, s: still([size, size]), p: still([0, 0]), nm: 'ellipse' },
    stroke
      ? { ty: 'st', c: still(c), o: still(100), w: still(stroke), lc: 2, lj: 2, nm: 'stroke' }
      : { ty: 'fl', c: still(c), o: still(100), r: 1, nm: 'fill' },
    {
      ty: 'tr',
      p: still([0, 0]),
      a: still([0, 0]),
      s: still([100, 100]),
      r: still(0),
      o: still(100),
      sk: still(0),
      sa: still(0),
    },
  ],
});
const layer = (ind: number, name: string, scale: unknown, shape: unknown) => ({
  ddd: 0,
  ind,
  ty: 4,
  nm: name,
  ks: { o: still(100), r: still(0), p: still([250, 250, 0]), a: still([0, 0, 0]), s: scale },
  ao: 0,
  shapes: [shape],
  ip: 0,
  op: 60,
  st: 0,
  bm: 0,
});
const pulse = (from: number, to: number) => ({
  a: 1,
  k: [
    { ...ease, t: 0, s: [from, from, 100], e: [to, to, 100] },
    { ...ease, t: 30, s: [to, to, 100], e: [from, from, 100] },
    { t: 60 },
  ],
});
const animation = {
  v: '5.5.7',
  fr: 30,
  ip: 0,
  op: 60,
  w: 500,
  h: 500,
  nm: 'pulse',
  ddd: 0,
  assets: [],
  layers: [
    layer(1, 'dot', pulse(40, 100), ellipse(200, [0.39, 0.4, 0.95, 1])),
    layer(2, 'ring', pulse(110, 80), ellipse(380, [0.39, 0.4, 0.95, 1], 14)),
  ],
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  useExternal('Lottie');

  const lottie = {
    type: 'Lottie',
    id: 'pulse',
    zIndex: 1,
    position: { left: 220, top: 40, width: 200, height: 200 },
    options: { graphic: { data: animation, loop: true }, panel: { fill: '#ffffff', cornerRadius: 16 } },
  } as Config;
  const dsl = single(
    [lottie, caption('Lottie: graphic.data is the animation JSON')],
    [
      captionIn,
      {
        characterId: 'pulse',
        characterActions: [
          {
            action: 'appear',
            startTime: 200,
            payload: { animation: { effect: 'fade', duration: 500, easing: 'quadOut' } },
          },
        ],
      },
    ],
  );
  const story = new Story(dsl, {
    dom: stage.dom,
    width: 640,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#f4f5f9',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 3500);
  return () => stage.dispose();
};

export default mount;
