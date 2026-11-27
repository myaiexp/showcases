# Writing a raylib example

Read this before building one. Each example is a real C program, compiled with
Emscripten against raylib's own source (docs/pattern.md § A package not on npm). It runs
in its own iframe, the way raylib's `src/shell.html` runs a program (`stage.ts`).

## The folder

- `main.c`: the program. The source view shows it first, so it is what the example is.
  Start it with a one-line `//` description, like every source file.
- `main.ts`: three lines, copied from `examples/particle-swarm/main.ts` with the title
  changed. Nothing else goes in it.
- `meta.ts`: as for any example. `docs` cites the headers used (`repo/src/raylib.h`,
  `repo/src/raymath.h`, `repo/src/rlgl.h`, `repo/src/rcamera.h`, `repo/src/rgestures.h`).
- Optional: more `.c`/`.h` files (all compiled together), `*.glsl` shader files (embedded
  at `/<name>`, so `LoadShader("scene.vs.glsl", "scene.fs.glsl")` works), `assets/`
  (embedded at `/assets/`). `build/` is written by `pnpm raylib-build`; never edit it.

## The program's shape

Copy this skeleton from the pilots (particle-swarm, orbiting-lights, theremin):

```c
static bool preview = false;
static void UpdateDrawFrame(void) { /* update, then BeginDrawing() … EndDrawing() */ }

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(800, 450, "raylib: <title>");
    /* load and generate everything here */
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    /* unload */
    CloseWindow();
    return 0;
}
```

- State lives in file-scope `static`s: the web loop calls `UpdateDrawFrame` with no
  arguments. Time steps come from `GetFrameTime()`; the browser sets the frame rate.
- **Never call `WindowShouldClose()` on the web path.** On web it calls
  `emscripten_sleep`, which aborts the program without Asyncify (not linked).
- The window is 800×450, always. No `FLAG_WINDOW_RESIZABLE`, `FLAG_FULLSCREEN_MODE`,
  `FLAG_WINDOW_HIGHDPI` or `SetWindowSize`: the iframe scales the canvas. `FLAG_MSAA_4X_HINT`
  works (set it before `InitWindow`).
- The code must compile natively too (the `#else` branch): plain C99, raylib API only.
  No `EM_ASM`/`EM_JS`; the offline test fails them.

## Cards (`--preview`)

A card shows the 800×450 canvas at about 258×145, with no pointer or keyboard input.
Up to six run at once.

- **Look alive without input.** Run an autopilot, an attract mode, or a scripted demo
  that drives the same code paths the user would (a fake cursor path, an AI player).
- **Draw for a third of the size.** Lines 2px or more, text 20px or more. Hide
  instructions, FPS counters and small HUD text in preview.
- **No sound.** Never `InitAudioDevice()` in preview. The host also holds every card's
  AudioContext suspended, but the program must not rely on that. An audio example still
  draws what it would play: run the synthesis code into a buffer and plot it.
- Keep it light: fewer particles or a smaller simulation in preview if it is heavy.

## The full view

- Keyboard input works once the view has focus; the stage focuses the canvas on start, and
  a click gives it back. Mouse coordinates are canvas pixels at any display scale.
- Say the controls on screen (top-left, 20px, LIGHTGRAY), as the pilots do.
- Audio: browsers allow sound only after a user gesture. Call `InitAudioDevice()` on the
  first click or key press (`IsMouseButtonPressed`, `GetKeyPressed`), and show "Click to
  start the sound" until then. Keep volume at zero while `!IsCursorOnScreen()` if the
  mouse plays it.

## Nothing comes from files

There are no asset files to load, and cards must never fetch. Make everything in code:

- Images and textures: `GenImageColor`, `GenImageGradient*`, `GenImageChecked`,
  `GenImageWhiteNoise`, `GenImagePerlinNoise`, `GenImageCellular`, `GenImageText`, then the
  `Image*` drawing and manipulation functions, then `LoadTextureFromImage`.
- Meshes: `GenMesh*`, `GenMeshHeightmap`, `GenMeshCubicmap`, or a `Mesh` filled by hand
  and passed to `UploadMesh`.
- Fonts: `GetFontDefault()`, or a bitmap font drawn into an Image and loaded with
  `LoadFontFromImage`. There is no TTF in the repo.
- Sounds: fill a `Wave` by hand and `LoadSoundFromWave`, or stream with `LoadAudioStream`
  and `SetAudioStreamCallback`.
- Shaders: GLSL ES 3.00 (WebGL 2): `#version 300 es`, `precision mediump float;` in
  fragment shaders, `in`/`out`, your own `out vec4` colour. raylib binds the attribute and
  uniform names in rlgl.h (`vertexPosition`, `vertexTexCoord`, `vertexNormal`,
  `vertexColor`, `mvp`, `matModel`, `matNormal`, `colDiffuse`, `texture0`). Write them as
  C strings for `LoadShaderFromMemory`, or as `.glsl` files beside main.c.

`test/raylib-offline.test.ts` fails a `Load*("name")` call whose file is not embedded, any
URL, and `emscripten_fetch`/wget.

## raylib 6.2 and C surprises

- Check every call against `docs/repo/src/raylib.h`: names moved across versions. 6.2 has
  no `ImageDraw` (use `ImageDrawImage`, `ImageDrawImageRec`, `ImageDrawImagePro`), and
  `DrawCircleGradient` takes a `Vector2` centre. `gcc -fsyntax-only -Wall -I
  packages/raylib/docs/repo/src main.c` catches a wrong signature in seconds, before a build.
- raylib.h `#define`s the colour names (`PINK`, `GOLD`, `LIME` …) and raymath.h defines
  `Wrap`, `Clamp`, `Lerp`, `Remap`: a file-scope name that collides gives a bare parse
  error or "too few arguments".
- `DrawTriangleFan` and `DrawTriangle` draw only counter-clockwise points in screen space
  (y down); a fan built from increasing angles is culled and draws nothing.
- `DrawCircleGradient(…, BLANK)` fades to transparent black, a dark halo on a light or
  coloured background: fade to the inner colour at alpha 0.
- `GetMousePosition()` is (0,0) until the pointer first moves over the canvas; guard
  mouse-following code with a "has moved" flag so it does not park in the corner.
- `time(NULL)`/`localtime` give the browser's local time in whole seconds; interpolate
  with `GetTime()` for anything smooth.
- `rlEnableWireMode` and `DrawModelWires` draw nothing on WebGL (no `glPolygonMode`):
  draw wireframes as `DrawLine3D` edges from `mesh.vertices`/`mesh.indices`.
- No pointer lock in the gallery: first-person views look by dragging or by cursor at the
  screen edge, not `DisableCursor`.
- Immediate-mode 3D shapes (`DrawCubeV` …) reach a custom vertex shader already in world
  space (rlgl applies the matrix stack on the CPU); face normals can come from
  `dFdx`/`dFdy` of the position.
- Additive billboards need `rlDisableDepthMask()` around them; alpha-blended
  `DrawBillboardRec` sprites need a back-to-front sort.
- `UpdateMeshBuffer` indices are `mesh.vboId` slots (0 positions, 2 normals, 3 colours);
  allocate hand-filled mesh arrays with `MemAlloc` so `UnloadModel` can free them.
- Automation events: `AutomationEventType` is private to rcore (KEY_UP=1, KEY_DOWN=2,
  MOUSE_BUTTON_UP=5, MOUSE_BUTTON_DOWN=6, MOUSE_POSITION=7). Call
  `SetAutomationEventBaseFrame(0)` before recording. `PlayAutomationEvent` leaves the
  injected state in place, so a replayed key can stay down; replay mouse events only.
- Gestures come from the mouse too. `GESTURE_TAP` and swipes last one frame,
  `GESTURE_DRAG` needs ~0.3 s of holding first, `GetGestureDragVector` is in normalised
  screen units and `GetGestureDragAngle` counts counter-clockwise with y up.
- `ComputeMD5` returns little-endian words (swap bytes for the usual hex); the SHA words
  print directly. Include `<stdio.h>` for `snprintf`.
- `SetShaderValueTexture` binds only for batched draws (`DrawTexture*`, `DrawRectangle*`):
  call it after `BeginShaderMode`, every frame. `DrawMesh`/`DrawModel` ignore it, so a
  mesh's second texture (a shadow map) goes in a material map (`MATERIAL_MAP_EMISSION`,
  with `shader.locs[SHADER_LOC_MAP_EMISSION]` set to its sampler).
- `rlLoadTextureDepth(w, h, false)` is a samplable depth texture on WebGL 2; a hand-built
  framebuffer wrapped as a `RenderTexture2D` works with `BeginTextureMode`.
- `DrawMeshInstanced` needs `shader.locs[SHADER_LOC_MATRIX_MODEL] =
  GetShaderLocationAttrib(shader, "instanceTransform")`; `mvp` is then view×projection.
- A render texture's v axis runs up: flip one in the shader when sampling it beside a
  normal texture. An index stored in a texture's `.r` needs the default nearest filter.
- Include `<stddef.h>` when passing `NULL` (e.g. `LoadShader(NULL, …)`), for native builds.
- `rlScissor` counts y from the framebuffer's bottom, `BeginScissorMode` from the top, and
  both replace the clip: nested regions need your own stack of intersected rects. Flush
  with `rlDrawRenderBatchActive()` before changing it.
- Raw `rlBegin` batches drop vertices past the batch size: call
  `rlCheckRenderBatchLimit(4)` before each quad. rlgl has no depth-function setter, so
  x-ray effects come from draw order with `rlDisableDepthTest`/`rlDisableDepthMask`.
- `LoadFontFromImage`: write the sheet as a `Color` array (no `ImageDraw*` blending), key
  colour on a 1 px border and between cells, cell background non-key. Its glyphs have
  `advanceX == 0`, so pass `spacing` yourself.
- The default font is 10 px and Latin-1 only: sizes in multiples of 10 stay crisp.
  `GetGlyphInfo(font, cp).value != cp` finds a missing glyph.
- `TextSplit`, `TextToLower`, `TextSubtext`, `TextFormat` and `CodepointToUTF8` return
  static buffers (1023 bytes for the first two): copy results at once.
- A `Sound` has no loop flag: restart it when `!IsSoundPlaying`, and give its Wave a whole
  number of cycles so the seam is silent. `UnloadSound` does not free a hand-built Wave's
  data: `UnloadWave` it too.
- Stream callbacks and audio processors never run without a device, so a silent card
  calls the same generator and effect functions from the main loop. Processors get
  interleaved stereo floats, edited in place.
- `MatrixToFloat(m)` is `.v` of a temporary: pass it straight to `rlMultMatrixf`, never
  store the pointer (keep a `float16` from `MatrixToFloatV` instead).
- Don't name file-scope variables `time` or `clock` (libc names under Emscripten).
- In `meta.ts`, a summary with an apostrophe goes in double quotes. A syntax error in one
  meta.ts stops the whole gallery loading, for every builder at once.

## Building and checking

- `pnpm raylib-build --host desktop <slug>...` on the VPS (the desktop has emsdk;
  without `--host`, emcc must be on PATH). With no slugs it rebuilds every stale example.
  Commit `build/` with the source: `test/raylib-builds.test.ts` fails when they disagree.
- `pnpm check:pkg raylib`.
- Look at the full view and the card in `pnpm dev`; a crash shows "The program stopped"
  over the view, and "Program output" lists raylib's log (shader compile errors land there).
