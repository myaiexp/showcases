// A tiny DOM builder: each example writes its Swiper markup out as a readable tree
//
// h('div.swiper', [h('div.swiper-wrapper', slides), h('div.swiper-pagination')]) builds
// <div class="swiper"><div class="swiper-wrapper">…</div><div class="swiper-pagination"></div></div>.
// The tag string is `tag.class.class#id`; attrs set attributes (style as a string, data-*
// included), and a string child becomes a text node. No innerHTML, so nothing is parsed.

type Child = Node | string | null | undefined | false;
type Attrs = Record<string, string | number | boolean | null | undefined>;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K | `${K}.${string}` | `${K}#${string}`,
  attrs?: Attrs | Child[] | string,
  children?: Child[] | string,
): HTMLElementTagNameMap[K];
export function h(tag: string, attrs?: Attrs | Child[] | string, children?: Child[] | string): HTMLElement;
export function h(tag: string, attrs?: Attrs | Child[] | string, children?: Child[] | string): HTMLElement {
  if (Array.isArray(attrs) || typeof attrs === 'string') {
    children = attrs;
    attrs = undefined;
  }
  const [head, id] = tag.split('#') as [string, string | undefined];
  const [name, ...classes] = head.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (id) el.id = id;
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    el.setAttribute(key, value === true ? '' : String(value));
  }
  const kids = typeof children === 'string' ? [children] : (children ?? []);
  for (const kid of kids) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid);
  }
  return el;
}

/** `n` numbers 0…n-1, for building a row of slides: `range(8).map((i) => h(...))`. */
export function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}
