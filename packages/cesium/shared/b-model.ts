// Loads a glTF Model into a scene and waits until its nodes
import { Model, type Scene } from 'cesium';
import type { Stage } from './stage.ts';

type ModelOptions = Parameters<typeof Model.fromGltfAsync>[0];

/** `Model.fromGltfAsync` plus `primitives.add` plus the wait for `readyEvent`; undefined if the stage was disposed meanwhile. */
export async function addModel(stage: Stage, scene: Scene, options: ModelOptions): Promise<Model | undefined> {
  const model = await Model.fromGltfAsync(options);
  if (stage.disposed) {
    model.destroy();
    return undefined;
  }
  scene.primitives.add(model);
  if (!model.ready) {
    await new Promise<void>((done) => {
      const off = model.readyEvent.addEventListener(() => (off(), done()));
      stage.signal.addEventListener('abort', () => done(), { once: true });
    });
  }
  return stage.disposed ? undefined : model;
}
