// @vitest-environment happy-dom
// Tests for the stage chrome: scene size, column order, card caption, readout panel, pane rows
import { describe, expect, it } from 'vitest';
import { createChrome, createScene } from './chrome.ts';
import { createPaneRow } from './pane-row.ts';
import { createCell } from './pane.ts';

function mount(width = 0): HTMLElement {
  const el = document.createElement('div');
  Object.defineProperty(el, 'clientWidth', { value: width });
  return el;
}

describe('createScene', () => {
  it('caps the full view at `width` and keeps its height', () => {
    const wide = createScene(mount(1000), { preview: false, width: 760, height: 440 });
    expect([wide.width, wide.height]).toEqual([760, 440]);
    expect(wide.root.style.width).toBe('760px');
    expect(createScene(mount(390.7), { preview: false, width: 760, height: 440 }).width).toBe(390);
  });

  it('fills a card at 200px tall, with square corners', () => {
    const card = createScene(mount(300), { preview: true, width: 100, height: 440 });
    expect([card.width, card.height]).toEqual([300, 200]);
    expect(parseFloat(card.root.style.borderRadius)).toBe(0);
  });

  it('spans the column with no width cap, and grows with its content with no height', () => {
    const { root } = createScene(mount(500), { preview: false });
    expect(root.style.width).toBe('100%');
    expect(root.style.height).toBe('');
  });
});

describe('createChrome', () => {
  it('stacks scene, caption, panel, hint and bar in the full view', () => {
    const el = mount();
    const { root } = createScene(el, { preview: false });
    const c = createChrome(el, root, { preview: false, caption: 'prose', panel: 500, hint: 'Click it', maxWidth: 640 });
    const kids = [...c.box.children] as HTMLElement[];
    expect(el.firstElementChild).toBe(c.box);
    expect(kids).toEqual([root, c.caption, kids[2], kids[3], c.bar]);
    expect(kids[2]!.tagName).toBe('PRE');
    expect(kids[3]!.textContent).toBe('Click it');
    for (const i of [1, 3, 4]) expect(kids[i]!.style.maxWidth).toBe('640px');
    c.say('Hello');
    expect(c.caption!.textContent).toBe('Hello');
  });

  it('shows the readout panel only while it has text', () => {
    const el = mount();
    const { root } = createScene(el, { preview: false });
    const c = createChrome(el, root, { preview: false, panel: 500 });
    const pre = c.panel!;
    expect(pre.parentElement).toBe(c.box);
    expect(pre.style.display).toBe('none');
    c.info('x = 1');
    expect([pre.textContent, pre.style.display]).toEqual(['x = 1', 'block']);
    c.info('');
    expect(pre.style.display).toBe('none');
  });

  it('overlays the caption in a card and has no bar, hint or panel', () => {
    const el = mount();
    const { root } = createScene(el, { preview: true });
    const c = createChrome(el, root, { preview: true, caption: 'readout', panel: 500, hint: 'Click it' });
    expect([c.bar, c.panel]).toEqual([null, null]);
    expect([...c.box.children]).toEqual([root]);
    expect(c.caption!.parentElement).toBe(root);
    expect(c.caption!.style.position).toBe('absolute');
    expect(() => c.info('ignored')).not.toThrow();
  });

  it('has no caption unless asked for one', () => {
    const el = mount();
    const { root } = createScene(el, { preview: false });
    const c = createChrome(el, root, { preview: false });
    expect(c.caption).toBeNull();
    c.say('ignored');
    expect(c.box.textContent).toBe('');
  });
});

describe('createCell', () => {
  it('adds labelled cells in order, before a card caption', () => {
    const el = mount();
    const { root } = createScene(el, { preview: true });
    const { caption } = createChrome(el, root, { preview: true, caption: 'prose' });
    const a = createCell(root, { flat: true, label: 'A', before: caption });
    const b = createCell(root, { flat: true, grow: 2, before: caption });
    expect([...root.children]).toEqual([a, b, caption]);
    expect(a.textContent).toBe('A');
    expect(b.style.flexGrow).toBe('2');
  });

  it('appends when the caption is not in the scene (the full view)', () => {
    const el = mount();
    const { root } = createScene(el, { preview: false });
    const { caption } = createChrome(el, root, { preview: false, caption: 'prose' });
    const cell = createCell(root, { before: caption });
    expect(root.lastElementChild).toBe(cell);
  });
});

describe('createPaneRow', () => {
  it('splits the width between panes and leaves room for their captions', () => {
    const row = createPaneRow(mount(612), { preview: false, captions: ['one', 'two'], width: 900, height: 400 });
    expect(row.panes.map((p) => [p.width, p.height, p.caption?.textContent])).toEqual([
      [300, 378, 'one'],
      [300, 378, 'two'],
    ]);
    expect(row.row.children).toHaveLength(2);
  });

  it('makes one uncaptioned pane by default, and applies both width caps', () => {
    const one = createPaneRow(mount(1200), { preview: false, width: 760, height: 400 }).panes;
    expect(one.map((p) => [p.width, p.height, p.caption])).toEqual([[760, 400, null]]);
    expect(createPaneRow(mount(1200), { preview: false, paneWidth: 860, height: 400 }).panes[0]!.width).toBe(860);
    expect(createPaneRow(mount(280), { preview: true, width: 100, height: 400 }).panes[0]).toMatchObject({
      width: 280,
      height: 200,
    });
  });
});
