// A dense pile of overlapping large nodes, so which one is on top is obvious
import Graph from 'graphology';
import { seeded } from '@/random.ts';

export function buildPile(): Graph {
  const rand = seeded(13);
  const graph = new Graph();
  const palette = ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#8ecae6'];
  for (let i = 0; i < 40; i++) {
    graph.addNode(`n${i}`, {
      label: `${i}`,
      x: rand() * 24,
      y: rand() * 14,
      size: 1 + rand() * 0.9,
      color: palette[i % palette.length],
    });
  }
  return graph;
}
