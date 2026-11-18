// Instanced asteroid belt: runs main.c, compiled to WebAssembly by pnpm raylib-build
import { raylibExample } from '../../shared/stage.ts';
import program from './build/program.js?url';
import wasm from './build/program.wasm?url';

export default raylibExample(program, wasm);
