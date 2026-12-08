// Registers billboard.js's optional modules once per window, before any chart
//
// grid(), zoom(), subchart() and selection() add their option defaults to every chart generated
// AFTER the first call (Options.setOptions) and their methods to the shared prototype at once.
// A chart generated before the first call has the methods but not the defaults, so its next redraw
// throws (`config.grid_x_lines.length` in internals/redraw.ts). Cards mount in scroll order, so the
// gallery registers them all up front: MODULE_IMPORTS.md § "Register modules once at app
// bootstrap". Examples still call the resolvers they use, so their source stays complete.
// Shape resolvers are left out on purpose: the canvas entry's shape resolvers must be the first
// to register in a framed canvas example (traps.md).
import { category, exportApi, flow, grid, regions, selection, subchart, zoom } from 'billboard.js';

grid();
regions();
flow();
exportApi();
category();
zoom();
subchart();
selection();
