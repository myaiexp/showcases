// createUnitTemplate: data, scenes and queries become a whole unit-chart story
import { createUnitTemplate, Player, Story } from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const groups = ['north', 'south', 'east', 'west'];
  const data = Array.from({ length: 160 }, (_, i) => ({ id: i, region: groups[i % 4], vip: i % 10 === 0 }));
  const title = (text: string, fill = '#1f2937') => [{ text, fill, fontSize: 26, fontWeight: 'bold' }];

  const dsl = createUnitTemplate({
    layout: {
      width: 640,
      height: 400,
      title: {
        height: 60,
        style: {
          fontSize: 26,
          textAlign: 'center',
          textBaseline: 'middle',
          fill: '#1f2937',
          fontWeight: 'bold',
        },
      },
      viz: { padding: { left: 30, right: 30, top: 20, bottom: 20 } },
    },
    unit: { gap: [0.4, 0.4], aspect: 1, defaultStyle: { symbolType: 'circle', fill: '#cbd5e1' } },
    data,
    scenes: [
      { title: title('160 customers'), sceneDuration: 2000, animationDuration: 600, nodes: [] },
      {
        title: title('half of them in the north and east', '#2563eb'),
        sceneDuration: 2000,
        animationDuration: 600,
        nodes: [{ query: (d) => d.region === 'north' || d.region === 'east', style: { fill: '#2563eb' } }],
      },
      {
        title: title('and a few VIPs', '#e11d48'),
        sceneDuration: 2000,
        animationDuration: 600,
        nodes: [{ query: (d) => d.vip, style: { fill: '#e11d48', symbolType: 'star' } }],
      },
    ],
  });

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
  stage.play(player, 1500);
  return () => stage.dispose();
};

export default mount;
