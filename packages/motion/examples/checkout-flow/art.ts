// Product thumbnails and icons drawn in code, as SVG strings
import { PRODUCTS, type ProductId } from './data.ts';

const art: Record<ProductId, string> = {
  mug: `<path d="M44 26h4a7 7 0 0 1 0 14h-4" fill="none" stroke="#b5532f" stroke-width="4" stroke-linecap="round"/>
    <path d="M17 22h28v20a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z" fill="#c9683d"/>
    <path d="M17 29h28" stroke="#e8a58a" stroke-width="3"/><path d="M17 22h28" stroke="#8f3f1f" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M26 15c-2-3 2-4 0-8M34 15c-2-3 2-4 0-8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`,
  throw: `<rect x="10" y="40" width="44" height="10" rx="3" fill="#6f9479"/><rect x="12" y="30" width="40" height="10" rx="3" fill="#8db398"/>
    <rect x="10" y="20" width="44" height="10" rx="3" fill="#6f9479"/>
    <path d="M10 25h44M12 35h40M10 45h44" stroke="#e9f1ea" stroke-width="1.6" stroke-dasharray="2 3"/>
    <path d="M48 20v10M48 40v10" stroke="#e9f1ea" stroke-width="2.4"/>`,
  lamp: `<circle cx="32" cy="26" r="21" fill="#fff3c4" fill-opacity=".75"/>
    <path d="M20 31l5-17h14l5 17z" fill="#d19a3a"/><path d="M25 14h14" stroke="#9a6d1c" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="30.5" y="31" width="3" height="16" fill="#9a6d1c"/><ellipse cx="32" cy="50" rx="11" ry="3.6" fill="#7d5714"/>`,
};

/** A square thumbnail (viewBox 64) for a product. */
export function thumbSvg(id: ProductId): string {
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${PRODUCTS[id].tone}"/>${art[id]}</svg>`;
}

const icon = (body: string): string =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const ICONS = {
  chevron: icon('<path d="m6 9 6 6 6-6"/>'),
  close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  truck: icon('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  bolt: icon('<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>'),
  store: icon('<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M10 20v-6h4v6"/>'),
  lock: icon('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  back: icon('<path d="M15 6l-6 6 6 6"/>'),
};

/** Brand marks on the card preview: plain shapes, nothing trademarked. */
export const BRAND_MARKS: Record<string, string> = {
  visa: '<svg viewBox="0 0 48 30"><path d="M4 22 10 6h4l-6 16zM17 6h4l-4 16h-4zM26 22l5-16h4l5 16h-4l-1-3h-4l-1 3z" fill="#fff"/></svg>',
  mastercard: '<svg viewBox="0 0 48 30"><circle cx="18" cy="15" r="10" fill="#e84a3c"/><circle cx="30" cy="15" r="10" fill="#f2a63a" fill-opacity=".92"/></svg>',
  amex: '<svg viewBox="0 0 48 30"><rect x="6" y="6" width="36" height="18" rx="3" fill="#fff" fill-opacity=".9"/><path d="M12 20 17 9l5 11M26 9v11M26 9l5 11 5-11" fill="none" stroke="#1d5b8f" stroke-width="2"/></svg>',
  discover: '<svg viewBox="0 0 48 30"><circle cx="30" cy="15" r="9" fill="#f08a3c"/><path d="M6 8h6a7 7 0 0 1 0 14H6z" fill="none" stroke="#fff" stroke-width="2.4"/></svg>',
  unknown: '<svg viewBox="0 0 48 30"><rect x="8" y="9" width="32" height="12" rx="3" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></svg>',
};
