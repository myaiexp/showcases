// Fades nodes and edges through the `opacity` style property, bound to an attribute
import Sigma from 'sigma';
import type { Mount } from '@/types.ts';
import { slider } from '@/ui/controls.ts';
import { buildGraph } from './data.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const container = document.createElement('div');
  container.className = 'stage';
  el.append(container);

  const graph = buildGraph(preview ? 24 : 40);

  const renderer = new Sigma(graph, container, {
    settings: { autoRescaleContent: 'nodes' },
    styles: {
      // opacity is a plain style property, so it binds to an attribute like color or size.
      nodes: { color: { attribute: 'color' }, size: { attribute: 'size' }, opacity: { attribute: 'opacity', defaultValue: 1 } },
      edges: { color: '#555', size: { attribute: 'size' }, opacity: { attribute: 'opacity', defaultValue: 1 } },
    },
  });

  // Writing the attribute is enough: sigma re-evaluates styles when graph attributes change.
  const setOpacity = (value: number): void => {
    graph.updateEachNodeAttributes((_node, attrs) => ({ ...attrs, opacity: value }));
    graph.updateEachEdgeAttributes((_edge, attrs) => ({ ...attrs, opacity: value }));
  };

  let frame = 0;
  if (preview) {
    const start = performance.now();
    const tick = (now: number): void => {
      setOpacity(0.55 + 0.45 * Math.sin((now - start) / 700));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  } else {
    const controls = document.createElement('div');
    controls.className = 'controls';
    slider(controls, {
      label: 'Opacity',
      min: 0.05,
      max: 1,
      step: 0.05,
      value: 0.5,
      format: (value) => `opacity: ${value.toFixed(2)}`,
      onInput: setOpacity,
    });
    setOpacity(0.5);
    el.append(controls);
  }

  return () => {
    cancelAnimationFrame(frame);
    renderer.kill();
  };
};

export default mount;
