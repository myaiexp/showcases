// renderElements() makes the element tree first; new TegakiEngine(container, { adopt: true }) takes it over
import { TegakiEngine, type TegakiEngineOptions } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Props = Record<string, unknown>;

/** The createElement the docs mean by "your HTML string builder": here it builds real nodes. */
function h(tag: string, props: Props, ...children: (Node | string)[]): HTMLElement {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'style') {
      for (const [prop, v] of Object.entries(value as Props)) {
        if (v == null) continue;
        if (prop.startsWith('--')) node.style.setProperty(prop, String(v));
        else (node.style as unknown as Props)[prop] = typeof v === 'number' && prop !== 'opacity' ? `${v}px` : v;
      }
    } else node.setAttribute(key, String(value));
  }
  node.append(...children);
  return node;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The text and canvas exist before the engine does; the engine adopts them.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '88px';

  const options: TegakiEngineOptions = {
    text: 'Pre-rendered',
    font: caveat,
    time: { mode: 'uncontrolled', loop: true },
  };

  // 1. The "server" step: the element tree for these options, and the props for the root.
  const { rootProps, content } = TegakiEngine.renderElements(options, h);
  for (const [prop, v] of Object.entries(rootProps.style as Props)) {
    if (v == null) continue;
    if (prop.startsWith('--')) container.style.setProperty(prop, String(v));
    else (container.style as unknown as Props)[prop] = typeof v === 'number' ? `${v}px` : v;
  }
  container.dataset.tegaki = 'root';
  container.append(content);
  stage.info(`before the engine: ${container.querySelectorAll('[data-tegaki]').length} data-tegaki elements, no strokes drawn`);

  // 2. The "client" step: the engine finds the elements by their data-tegaki attributes.
  stage.own(content); // the engine leaves adopted DOM alone, so the stage removes the tree we built
  stage.own(new TegakiEngine(container, { ...options, adopt: true }));

  stage.say('renderElements(options, createElement), then new TegakiEngine(el, { adopt: true })');
  return stage.dispose;
};

export default mount;
