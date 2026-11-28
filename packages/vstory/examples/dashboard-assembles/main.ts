// The Basic DSL tutorial's dashboard: six panels on a 1920×1080 canvas, bouncing in
import { Player, Story, type IStoryDSL } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { area1, bar1, gauge1, mockData, radar1, rose1 } from './specs.ts';

const panel = (cornerRadius: number) => ({
  fill: '#ffffff',
  shadowColor: 'rgba(0, 0, 0, 0.05)',
  shadowBlur: 10,
  shadowOffsetX: 4,
  shadowOffsetY: 4,
  cornerRadius,
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 480 });

  // A 1920×1080 canvas: three tall panels on top, three short ones below, 30px apart.
  const chart = (id: string, spec: object, left: number, top: number, height: number, extra = {}) => ({
    type: 'VChart',
    id,
    zIndex: 3,
    position: { top, left, width: 600, height },
    options: { spec, panel: panel(20), ...extra },
  });

  const characters = [
    {
      type: 'Text',
      id: 'Title',
      zIndex: 3,
      position: { top: 100, left: 1920 / 2, width: 1920, height: 90 },
      options: {
        graphic: {
          fontSize: 70,
          wordBreak: 'break-word',
          textAlign: 'center',
          textBaseline: 'bottom',
          fill: 'black',
          fontWeight: 200,
          text: 'A simple VStory dashboard',
        },
      },
    },
    {
      type: 'WaveScatter',
      id: 'wave-scatter',
      zIndex: 1,
      position: { top: 130, left: 30, width: 600, height: 630 },
      options: {
        data: { values: mockData.filter((item) => item.type === 'A') },
        categoryField: 'month',
        valueField: 'value',
        // The water-wave animation
        waveDuration: 2000,
        waveRatio: 0.00525,
        waveColor: '#0099ff',
        background: 'linear-gradient(180deg, #0099ff11 100%, #0099ff33 0%)',
        amplitude: 10,
        frequency: 2,
        panel: { ...panel(8), clip: true },
      },
    },
    chart('radar1', radar1, 660, 130, 630),
    chart('rose1', rose1, 1290, 130, 630),
    chart('gauge1', gauge1, 30, 790, 260, { padding: { left: 0, right: 0, top: 0, bottom: 0 } }),
    chart('bar1', bar1, 660, 790, 260),
    chart('area1', area1, 1290, 790, 260),
  ];

  const acts = [
    {
      id: 'page1',
      scenes: [
        {
          id: 'singleScene',
          actions: [
            // Everything but the bar and rose charts uses the default appear.
            {
              characterId: ['Title', 'area1', 'radar1', 'gauge1', 'wave-scatter'],
              characterActions: [
                { action: 'appear', startTime: 0, payload: { animation: { duration: 2000 } } },
              ],
            },
            // The bar and rose charts bring their marks in one by one.
            {
              characterId: ['bar1', 'rose1'],
              characterActions: [
                {
                  action: 'appear',
                  startTime: 0,
                  payload: { animation: { duration: 3000, oneByOne: true, dimensionCount: mockData.length } },
                },
              ],
            },
            // The panels themselves bounce as they come in.
            {
              characterId: ['area1', 'radar1', 'bar1', 'rose1', 'gauge1', 'wave-scatter'],
              characterActions: [
                {
                  action: 'bounce',
                  payload: { animation: { duration: 2000, easing: 'quadOut' }, type: 'bounce4', flipY: true },
                },
              ],
            },
          ],
        },
      ],
    },
  ];

  const story = new Story(
    // The 0.0.26 typings lack some fields the docs use (traps.md), hence the assertion.
    { characters, acts } as IStoryDSL,
    { dom: stage.dom, width: 1920, height: 1080, scaleX: 'auto', scaleY: 'auto', background: '#ebecf0' },
  );
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 4000);

  return () => stage.dispose();
};

export default mount;
