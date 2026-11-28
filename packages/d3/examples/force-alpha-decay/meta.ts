// d3 example: Alpha, decay and a cooling simulation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Alpha, decay and a cooling simulation",
  summary: "A force simulation is a cooling schedule: alpha starts at 1 and decays toward alphaTarget until it passes alphaMin and the timer stops. The chart traces alpha as the network settles; sliders set alphaDecay, velocityDecay and alphaTarget, and a button reheats it with alpha(1).restart().",
  section: "d3-force",
  tags: ["forceSimulation","simulation.alpha","simulation.alphaMin","simulation.alphaDecay","simulation.alphaTarget","simulation.velocityDecay","simulation.restart","simulation.on","forceLink","forceManyBody","forceCenter"],
  docs: ["repo/docs/d3-force/simulation.md","repo/docs/d3-force/link.md","repo/docs/d3-force/many-body.md","repo/docs/d3-force/center.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
