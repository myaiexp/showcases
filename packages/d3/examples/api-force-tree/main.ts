// D3's API index as a force-directed tree on canvas: drag any node, hover to read it
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { apiOutline, apiTree, type ApiNode } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

type Node = d3.HierarchyNode<ApiNode> & d3.SimulationNodeDatum;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const { canvas, context } = stage.canvas();

      // The tree's nodes and parent→child links feed the simulation directly.
      const root = d3.hierarchy(preview ? apiOutline() : apiTree());
      const nodes = root.descendants() as Node[];
      const links = root.links() as d3.SimulationLinkDatum<Node>[];
      const modules = root.children?.map((d) => d.data.name) ?? [];
      const hue = d3.scaleOrdinal(modules, d3.quantize(d3.interpolateRainbow, modules.length + 1));
      const colorOf = (d: Node): string => (d.depth === 0 ? '#ffffff' : hue((d.ancestors().at(-2) ?? d).data.name));
      const radiusOf = (d: Node): number => [7, 5, 3.2, 1.8][d.depth] ?? 1.8;

      // A custom force is any function of alpha that moves the nodes: this one keeps every node
      // inside the box, so no branch is pushed out of sight.
      const keepInside = (): void => {
        for (const d of nodes) {
          d.x = Math.max(8, Math.min(width - 8, d.x ?? 0));
          d.y = Math.max(8, Math.min(height - 8, d.y ?? 0));
        }
      };
      const simulation = stage.own(
        d3
          .forceSimulation(nodes)
          .force('link', d3.forceLink(links).distance((l) => [0, 40, 20, 9][(l.target as Node).depth] ?? 9).strength(1))
          .force('charge', d3.forceManyBody<Node>().strength((d) => [-120, -90, -24][d.depth] ?? -6).distanceMax(preview ? 120 : 200))
          .force('x', d3.forceX(width / 2).strength(preview ? 0.09 : 0.04))
          .force('y', d3.forceY(height / 2).strength(preview ? 0.12 : 0.07))
          .force('box', keepInside)
          .on('tick', draw),
      );

      let hovered: Node | undefined;
      function draw(): void {
        context.clearRect(0, 0, width, height);
        context.beginPath();
        for (const l of links) {
          const s = l.source as Node;
          const t = l.target as Node;
          context.moveTo(s.x ?? 0, s.y ?? 0);
          context.lineTo(t.x ?? 0, t.y ?? 0);
        }
        context.strokeStyle = 'rgba(200,200,220,0.25)';
        context.lineWidth = 0.7;
        context.stroke();
        for (const d of nodes) {
          context.beginPath();
          context.arc(d.x ?? 0, d.y ?? 0, radiusOf(d), 0, 2 * Math.PI);
          context.fillStyle = colorOf(d);
          context.fill();
        }
        // Module names on the canvas; the hovered node's name and description beside it.
        context.font = `${preview ? 8 : 11}px system-ui, sans-serif`;
        context.fillStyle = '#e6e6e6';
        if (!preview) for (const d of root.children ?? []) context.fillText((d.data.name ?? '').replace('d3-', ''), ((d as Node).x ?? 0) + 7, ((d as Node).y ?? 0) - 6);
        if (hovered) {
          context.font = '600 13px system-ui, sans-serif';
          const text = hovered.data.description ? `${hovered.data.name}: ${hovered.data.description}` : hovered.data.name;
          context.fillText(text, Math.min((hovered.x ?? 0) + 10, width - context.measureText(text).width - 8), (hovered.y ?? 0) + 18);
        }
      }

      // drag.subject picks the node under the pointer with simulation.find; a dragged node is
      // pinned with fx/fy and the simulation warms up while it moves.
      d3.select(canvas)
        .call(
          d3
            .drag<HTMLCanvasElement, unknown, Node | undefined>()
            .subject((event) => simulation.find(event.x, event.y, 24))
            .on('start', (event) => {
              if (!event.active) simulation.alphaTarget(0.3).restart();
              event.subject.fx = event.subject.x;
              event.subject.fy = event.subject.y;
            })
            .on('drag', (event) => {
              event.subject.fx = event.x;
              event.subject.fy = event.y;
            })
            .on('end', (event) => {
              if (!event.active) simulation.alphaTarget(0);
              event.subject.fx = null;
              event.subject.fy = null;
            }),
        )
        .on('pointermove', (event) => {
          const [x, y] = d3.pointer(event);
          hovered = simulation.find(x, y, 12);
          if (simulation.alpha() < simulation.alphaMin()) draw();
        });

      // Cards drag one module after another across the box with the scripted pointer.
      if (preview) {
        const ghost = stage.ghost();
        const tops = (root.children ?? []) as Node[];
        stage.every(3000, (i) => {
          const d = tops[(i * 7) % tops.length];
          if (!d) return;
          const [x0, y0] = [d.x ?? 0, d.y ?? 0];
          void ghost.drag(canvas, [[x0, y0], [width * (0.2 + 0.6 * ((i * 0.37) % 1)), height * (0.25 + 0.5 * ((i * 0.61) % 1))]], 1200);
        });
      }
    },
    { height: 600 },
  );

export default mount;
