// Paper Shaders: zero-dependency WebGL2 shader effects for backgrounds, masks and images
import { definePackage } from '@/types.ts';

export default definePackage({
  name: 'Paper Shaders',
  npm: '@paper-design/shaders',
  tagline: 'Thirty zero-dependency WebGL2 shaders: animated gradients, patterns, noise, light and image filters.',
  about:
    'Paper Shaders is a pack of fragment shaders built for websites: mesh and grain gradients, dithering, metaballs, god rays, liquid metal, fluted glass, halftone and more. The vanilla package exports each GLSL program with its uniform types, and one ShaderMount class that puts a canvas behind any element, keeps it sized to that element, feeds it uniforms and runs (or stops) the animation loop. Every parameter is a uniform you can change live with setUniforms(). These examples are built from the shader source, its parameter tables and the React wrappers that map props to uniforms; all images are painted in code.',
  category: 'Graphics',
  homepage: 'https://shaders.paper.design',
  docsUrl: 'https://shaders.paper.design',
  repo: 'https://github.com/paper-design/shaders',
  added: '2026-11-28',
  // The docs site lists the shaders in one flat order (shader-defs.ts), which runs gradients,
  // patterns, noise, shapes and light, then image filters; these sections keep that order.
  sections: [
    'Showcase',
    'Gradients',
    'Patterns',
    'Noise',
    'Shapes & light',
    'Image filters',
    'ShaderMount',
    'Sizing',
    'Colors & utilities',
  ],
});
