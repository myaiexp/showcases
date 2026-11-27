// raylib: the C videogames library, compiled from its source to WebAssembly
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'raylib',
  install: 'git clone --branch 6.2 https://github.com/raysan5/raylib',
  tagline: 'A simple C library for videogames programming: windows, input, 2D and 3D drawing, shaders and audio.',
  about:
    'raylib is plain C99 with no external dependencies: one header (raylib.h) for windows and input, 2D shapes, images and textures, fonts, 3D meshes and models, shaders, cameras and audio, plus raymath for vectors, matrices and quaternions and rlgl, its thin OpenGL layer. Nothing here is a JavaScript port. Each example is a C program, compiled with Emscripten 7.0.0 against raylib 6.2 built from its own source for the web (GLFW platform, OpenGL ES 3 as WebGL 2), and runs the way raylib\'s web shell runs it: one page, one canvas, the program\'s own main loop. The source shown is the C that was compiled.',
  category: 'Graphics',
  homepage: 'https://www.raylib.com/',
  docsUrl: 'https://www.raylib.com/cheatsheet/cheatsheet.html',
  repo: 'https://github.com/raysan5/raylib',
  added: '2026-11-18',
  // raylib.h's module order, with shaders (core's shader functions and rlgl) as their own
  // chapter and the two companion headers last.
  sections: ['Core', 'Shapes', 'Textures', 'Text', 'Models', 'Shaders', 'Audio', 'raymath', 'rlgl'],
});
