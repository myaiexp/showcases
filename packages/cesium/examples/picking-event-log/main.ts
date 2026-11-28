// ScreenSpaceEventHandler with several event types and a Shift modifier
import { Cartesian2, CesiumWidget, KeyboardEventModifier, ScreenSpaceEventHandler, ScreenSpaceEventType } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button } from '../../shared/controls.ts';
import { drift, lookAt } from '../../shared/b-view.ts';
import { overlay } from '../../shared/b-overlay.ts';

type Move = { endPosition: Cartesian2 };
type Click = { position: Cartesian2 };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  lookAt(widget, { lon: 10, lat: 30, range: 1.6e7, pitch: -90 });
  const hud = overlay(stage);

  const log: string[] = [];
  const say = (name: string, at: Cartesian2): void => {
    log.unshift(`${name.padEnd(18)} ${Math.round(at.x)}, ${Math.round(at.y)}`);
    log.length = Math.min(log.length, 6);
    hud.text(log.join('\n'));
    hud.dot(at);
  };

  // One handler for the canvas. An action is registered per event type, and optionally per key modifier.
  const handler = new ScreenSpaceEventHandler(widget.canvas);
  handler.setInputAction((e: Click) => say('LEFT_CLICK', e.position), ScreenSpaceEventType.LEFT_CLICK);
  handler.setInputAction((e: Click) => say('SHIFT+LEFT_CLICK', e.position), ScreenSpaceEventType.LEFT_CLICK, KeyboardEventModifier.SHIFT);
  handler.setInputAction((e: Click) => say('RIGHT_CLICK', e.position), ScreenSpaceEventType.RIGHT_CLICK);
  handler.setInputAction((e: Click) => say('LEFT_DOUBLE_CLICK', e.position), ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
  handler.setInputAction((e: Move) => say('MOUSE_MOVE', e.endPosition), ScreenSpaceEventType.MOUSE_MOVE);
  stage.onDispose(() => handler.destroy());

  // Registered actions can be read back with getInputAction: cards call them with made-up positions.
  if (stage.preview) {
    const w = stage.width;
    const script: [ScreenSpaceEventType, KeyboardEventModifier | undefined, 'position' | 'endPosition'][] = [
      [ScreenSpaceEventType.MOUSE_MOVE, undefined, 'endPosition'],
      [ScreenSpaceEventType.LEFT_CLICK, undefined, 'position'],
      [ScreenSpaceEventType.LEFT_CLICK, KeyboardEventModifier.SHIFT, 'position'],
      [ScreenSpaceEventType.RIGHT_CLICK, undefined, 'position'],
      [ScreenSpaceEventType.LEFT_DOUBLE_CLICK, undefined, 'position'],
    ];
    stage.every(800, (i) => {
      const [type, modifier, key] = script[i % script.length]!;
      const at = new Cartesian2(w * (0.2 + 0.6 * ((i * 0.31) % 1)), 60 + ((i * 47) % 120));
      // The typings declare the action's argument as an intersection of every event shape: one cast to a plain callback.
      const action = handler.getInputAction(type, modifier) as ((e: object) => void) | undefined;
      action?.(key === 'endPosition' ? { startPosition: at, endPosition: at } : { position: at });
    });
  } else {
    hud.text('Move, click, shift-click,\nright-click or double-click');
    if (stage.bar) button(stage.bar, 'Remove the SHIFT+LEFT_CLICK action', () => handler.removeInputAction(ScreenSpaceEventType.LEFT_CLICK, KeyboardEventModifier.SHIFT));
  }
  drift(stage, widget, 0.05);
  return () => stage.dispose();
};

export default mount;
