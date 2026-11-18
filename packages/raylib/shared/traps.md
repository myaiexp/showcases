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

## Building and checking

- `pnpm raylib-build --host desktop <slug>...` on the VPS (the desktop has emsdk;
  without `--host`, emcc must be on PATH). With no slugs it rebuilds every stale example.
  Commit `build/` with the source: `test/raylib-builds.test.ts` fails when they disagree.
- `pnpm check:pkg raylib`.
- Look at the full view and the card in `pnpm dev`; a crash shows "The program stopped"
  over the view, and "Program output" lists raylib's log (shader compile errors land there).
