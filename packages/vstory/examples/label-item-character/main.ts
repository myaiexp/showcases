// LabelItem callouts on a drawn line, in the default and the simple theme
import { Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { useExternal } from '../../shared/comp-external.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  useExternal('LabelItem');

  const pts = [
    { x: 0, y: 200 },
    { x: 100, y: 150 },
    { x: 200, y: 175 },
    { x: 300, y: 90 },
    { x: 400, y: 120 },
    { x: 500, y: 40 },
  ];
  const line = {
    type: 'Line',
    id: 'line',
    zIndex: 1,
    position: { left: 60, top: 70, width: 520, height: 220 },
    options: { graphic: { points: pts, stroke: '#2563eb', lineWidth: 4, curveType: 'monotone' } },
  } as Config;
  const label = (
    id: string,
    p: { x: number },
    y: number,
    top: string,
    bottom: string,
    theme: string,
    dx: number,
    dy: number,
  ): Config =>
    ({
      type: 'LabelItem',
      id,
      zIndex: 3,
      position: { left: 60 + p.x, top: 70 + y, width: 10, height: 10 },
      options: {
        graphic: {
          titleTop: top,
          titleBottom: bottom,
          contentOffsetX: dx,
          contentOffsetY: dy,
          theme,
          titleTopStyle: { fontSize: 18, fontWeight: 'bold', fill: '#1f2937' },
          titleBottomStyle: { fontSize: 13, fill: '#6b7280' },
          lineStyle: { stroke: '#1f2937', lineWidth: 1.5 },
          symbolStartStyle: { symbolType: 'circle', size: 8, fill: '#2563eb' },
          symbolEndStyle: { symbolType: 'circle', size: 6, fill: '#1f2937' },
          symbolStartOuterStyle: { symbolType: 'circle', size: 16, stroke: '#2563eb' },
        },
      },
    }) as Config;

  const dsl = single(
    [
      line,
      label('l1', pts[1]!, 150, 'Launch', 'week 12', 'default', 90, 70),
      label('l2', pts[3]!, 90, 'Peak', 'week 31', 'default', 90, -60),
      label('l3', pts[5]!, 40, 'Now', 'week 52', 'simple', -80, 60),
      caption('LabelItem: titleTop, titleBottom, contentOffset, theme'),
    ],
    [
      captionIn,
      {
        characterId: 'line',
        characterActions: [
          {
            action: 'appear',
            startTime: 100,
            payload: { animation: { effect: 'wipe', duration: 1200, easing: 'linear' } },
          },
        ],
      },
      ...['l1', 'l2', 'l3'].map((id, i) => ({
        characterId: id,
        characterActions: [
          {
            action: 'appear',
            startTime: 1000 + i * 500,
            payload: { animation: { effect: 'default', duration: 700, easing: 'quadOut' } },
          },
        ],
      })),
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
  stage.play(player, 1200);
  return () => stage.dispose();
};

export default mount;
