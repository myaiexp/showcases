// Snapshot of the core blocks and extensions the plus-minus plugin replaces
import * as Blockly from 'blockly';

export const TYPES = ['controls_if', 'text_join', 'lists_create_with', 'procedures_defnoreturn', 'procedures_defreturn'];
const registry = Blockly.Extensions.TEST_ONLY.allExtensions as Record<string, unknown>;

export const stockExtensions: Record<string, unknown> = { ...registry };
export const stockBlocks: Record<string, unknown> = Object.fromEntries(TYPES.map((t) => [t, Blockly.Blocks[t]]));
