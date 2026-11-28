// Each d3-fetch loader reading a blob: URL made in the page, and what it returns
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="#ffd166"/></svg>`;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      // The files live in the page: each is a Blob behind an object URL, revoked on cleanup.
      const urls: string[] = [];
      const file = (text: string, type: string): string => {
        const url = URL.createObjectURL(new Blob([text], { type }));
        urls.push(url);
        return url;
      };
      stage.onCleanup(() => urls.forEach((u) => URL.revokeObjectURL(u)));

      const csvUrl = file('name,value\napples,3\npears,5\nplums,2', 'text/csv');
      const loaders: { call: string; load: () => Promise<unknown>; describe: (r: never) => string }[] = [
        { call: 'd3.text(url)', load: () => d3.text(file('Hello, world!', 'text/plain')), describe: (r: string) => JSON.stringify(r) },
        { call: 'd3.json(url)', load: () => d3.json(file('{"answer":42,"tags":["a","b"]}', 'application/json')), describe: (r: object) => `object ${JSON.stringify(r)}` },
        { call: 'd3.csv(url, d3.autoType)', load: () => d3.csv(csvUrl, d3.autoType), describe: (r: d3.DSVRowArray) => `${r.length} rows · columns ${r.columns.join(', ')} · value ${typeof r[0]?.value}` },
        { call: 'd3.csv(url)', load: () => d3.csv(csvUrl), describe: (r: d3.DSVRowArray) => `${r.length} rows · value is a ${typeof r[0]?.value}` },
        { call: 'd3.tsv(url)', load: () => d3.tsv(file('a\tb\n1\t2', 'text/tab-separated-values')), describe: (r: d3.DSVRowArray) => `${r.length} row · ${JSON.stringify(r[0])}` },
        { call: 'd3.dsv("|", url)', load: () => d3.dsv('|', file('x|y\n3|4\n5|6', 'text/plain')), describe: (r: d3.DSVRowArray) => `${r.length} rows · ${JSON.stringify(r[1])}` },
        { call: 'd3.xml(url)', load: () => d3.xml(file('<note><to>D3</to></note>', 'application/xml')), describe: (r: XMLDocument) => `XMLDocument <${r.documentElement.nodeName}>` },
        { call: 'd3.html(url)', load: () => d3.html(file('<p>Hello <b>D3</b></p>', 'text/html')), describe: (r: Document) => `Document, body text "${r.body.textContent}"` },
        { call: 'd3.svg(url)', load: () => d3.svg(file(svgMarkup, 'image/svg+xml')), describe: (r: Document) => `Document <${r.documentElement.nodeName}> ${r.documentElement.childElementCount} child` },
        { call: 'd3.image(url)', load: () => d3.image(file(svgMarkup, 'image/svg+xml')), describe: (r: HTMLImageElement) => `HTMLImageElement ${r.naturalWidth}×${r.naturalHeight}` },
        { call: 'd3.blob(url)', load: () => d3.blob(csvUrl), describe: (r: Blob) => `Blob ${r.size} bytes, ${r.type}` },
        { call: 'd3.buffer(url)', load: () => d3.buffer(csvUrl), describe: (r: ArrayBuffer) => `ArrayBuffer ${r.byteLength} bytes` },
      ];

      const rowH = Math.min(30, (height - 8) / loaders.length);
      const fs = preview ? 7.5 : 12;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]).attr('font-family', 'ui-monospace, monospace').attr('font-size', fs);
      const row = svg
        .selectAll('g')
        .data(loaders)
        .join('g')
        .attr('transform', (_, i) => `translate(8,${8 + i * rowH + rowH * 0.65})`);
      row.append('text').attr('fill', '#7cc4ff').text((d) => d.call);
      const out = row.append('text').attr('x', preview ? 118 : 230).attr('fill', '#bbb');

      // Every loader returns a promise; each result is written into its row as it resolves.
      async function run(): Promise<void> {
        out.text('…').attr('fill', '#666');
        for (const [i, l] of loaders.entries()) {
          await new Promise((r) => setTimeout(r, preview ? 220 : 120));
          if (!stage.alive) return;
          const result = await l.load().catch((e: Error) => e);
          out
            .filter((_, j) => j === i)
            .attr('fill', result instanceof Error ? '#ef6f6c' : '#e6e6e6')
            .text(result instanceof Error ? result.message : l.describe(result as never));
        }
      }
      void run();
      stage.every(preview ? 5000 : 8000, () => run());
      stage.root.append(svg.node()!);
    },
    { height: 400 },
  );

export default mount;
