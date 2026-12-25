// The library's NNDescent and UMAP constructors, safe to call at the same time
import * as atlas from 'embedding-atlas';
import { once } from '@/once.ts';

/**
 * The constructors share one WebAssembly module, which the first call loads. The library checks
 * whether it is loaded before awaiting it, so two first calls each make an instance, and the
 * second replaces the first: an index or layout already made then points into the wrong memory
 * ("memory access out of bounds", or an "unreachable" trap whenever the garbage collector frees
 * it). One small index, made alone, loads the module before any other call starts.
 */
const loaded = once(async () => {
  const points = Float32Array.from({ length: 16 }, (_, i) => i);
  (await atlas.createNNDescent(8, 2, points, { nNeighbors: 2 })).destroy();
});

export const createNNDescent: typeof atlas.createNNDescent = async (...args) => {
  await loaded();
  return atlas.createNNDescent(...args);
};

export const createUMAP: typeof atlas.createUMAP = async (...args) => {
  await loaded();
  return atlas.createUMAP(...args);
};

export const createUMAPFromKNN: typeof atlas.createUMAPFromKNN = async (...args) => {
  await loaded();
  return atlas.createUMAPFromKNN(...args);
};
