// Loads A-Frame inside an example's iframe (frame.ts imports this only there)
// Named here so any program that reaches this file has the declaration, not only one that includes the whole package.
/// <reference path="./aframe-module.d.ts" />
import AFRAME from 'aframe';
import type { AFrame } from './types.ts';

export default AFRAME as unknown as AFrame;
