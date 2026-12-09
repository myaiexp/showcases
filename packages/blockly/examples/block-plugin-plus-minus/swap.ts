// Swaps the page between stock and plus-minus blocks, counted per mount
import * as Blockly from 'blockly';
import { TYPES, stockBlocks, stockExtensions } from './stock.ts';

const registry = Blockly.Extensions.TEST_ONLY.allExtensions as Record<string, unknown>;

// The plugin has just run (it is imported between stock.ts and this file). Remember what it
// changed, then put the stock versions straight back so other galleries are unaffected.
const changed = Object.keys(registry).filter((k) => k in stockExtensions && registry[k] !== stockExtensions[k]);
const plusMinusExtensions = Object.fromEntries(changed.map((k) => [k, registry[k]]));
const plusMinusBlocks = Object.fromEntries(TYPES.map((t) => [t, Blockly.Blocks[t]]));

function install(extensions: Record<string, unknown>, blocks: Record<string, unknown>): void {
  for (const k of changed) registry[k] = extensions[k];
  for (const t of TYPES) Blockly.Blocks[t] = blocks[t];
}

// Counted, because a card and the full view can be mounted at once: the stock blocks come
// back only when the last mount that wanted plus-minus blocks has gone.
let users = 0;
export function usePlusMinus(): void {
  if (users++ === 0) install(plusMinusExtensions, plusMinusBlocks);
}
export function useStock(): void {
  if (--users === 0) install(stockExtensions, stockBlocks);
}
install(stockExtensions, stockBlocks);
