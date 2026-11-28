// Venn diagram
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'path',
        data: {
          type: 'inline',
          value: [
            { sets: ['WeChat'], size: 1200, label: 'WeChat' },
            { sets: ['Weibo'], size: 800, label: 'Weibo' },
            { sets: ['TikTok'], size: 1000, label: 'TikTok' },
            { sets: ['WeChat', 'Weibo'], size: 300, label: 'WeChat & Weibo' },
            { sets: ['WeChat', 'TikTok'], size: 400, label: 'WeChat & TikTok' },
            { sets: ['Weibo', 'TikTok'], size: 200, label: 'Weibo & TikTok' },
            { sets: ['WeChat', 'Weibo', 'TikTok'], size: 150 },
          ],
          transform: [{ type: 'venn' }],
        },
        encode: { d: 'path', color: 'key' },
        labels: [{ position: 'inside', text: (d: any) => d.label || '', fontSize: stage.preview ? 9 : 12, fill: '#fff' }],
        style: { opacity: (d: any) => (d.sets.length > 1 ? 0.3 : 0.7) },
        state: { inactive: { opacity: 0.2 }, active: { opacity: 0.9 } },
        interaction: { elementHighlight: true },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
