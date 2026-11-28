// Image mark with painted icons
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const paint = (hue: number, sides: number): string => {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d') as CanvasRenderingContext2D;
        g.fillStyle = 'hsl(' + hue + ' 70% 55%)';
        g.beginPath();
        for (let i = 0; i < sides; i++) {
          const a = (2 * Math.PI * i) / sides - Math.PI / 2;
          g.lineTo(32 + 28 * Math.cos(a), 32 + 28 * Math.sin(a));
        }
        g.closePath();
        g.fill();
        return c.toDataURL();
      };
      const data = [];
      for (let y = 1; y <= 3; y++) for (let x = 1; x <= 6; x++) data.push({ x: String(x), y, img: paint((x * 47 + y * 90) % 360, 3 + ((x + y) % 4)) });
      chart.options({
        type: 'image',
        data,
        encode: { x: 'x', y: 'y', src: (d: any) => d.img },
        scale: { y: { domain: [0, 4] } },
        style: { width: stage.preview ? 22 : 40, height: stage.preview ? 22 : 40 },
        axis: false,
        legend: false,
        tooltip: false,
      });
      await chart.render();
    },
  );

export default mount;
