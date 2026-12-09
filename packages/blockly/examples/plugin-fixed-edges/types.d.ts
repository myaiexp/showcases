// Types for @blockly/fixed-edges, which ships none
declare module '@blockly/fixed-edges' {
  import * as Blockly from 'blockly';
  export class FixedEdgesMetricsManager extends Blockly.MetricsManager {
    static setFixedEdges(edges: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean }): void;
  }
}
