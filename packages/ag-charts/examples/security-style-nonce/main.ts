// Style Nonce: styleNonce stamps the chart's style tags for a nonce-based CSP
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A real page would generate this per page load and send the same value in its
// Content-Security-Policy header (style-src 'nonce-...').
const NONCE = '416d1177';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  stage.own(
    AgCharts.create({
      ...stage.options,
      styleNonce: NONCE,
      title: { text: 'Chart with a style nonce' },
      data: [
        { region: 'North', orders: 320 },
        { region: 'South', orders: 210 },
        { region: 'East', orders: 450 },
        { region: 'West', orders: 380 },
      ],
      series: [{ type: 'bar', xKey: 'region', yKey: 'orders' }],
    }),
  );

  if (!stage.preview) stage.say(`styleNonce: '${NONCE}'. A page whose CSP says style-src 'nonce-${NONCE}' runs this chart without unsafe-inline.`);
  return stage.dispose;
}
