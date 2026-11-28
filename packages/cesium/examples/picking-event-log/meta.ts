// cesium example: Screen-space event handler
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Screen-space event handler',
  summary:
    'A ScreenSpaceEventHandler with actions for MOUSE_MOVE, LEFT_CLICK, RIGHT_CLICK, LEFT_DOUBLE_CLICK and a Shift-modified click, logged as they fire; cards fire the registered actions through getInputAction.',
  section: 'Picking and input',
  tags: ['ScreenSpaceEventHandler', 'setInputAction', 'getInputAction', 'KeyboardEventModifier', 'ScreenSpaceEventType'],
  docs: [
    'repo/packages/engine/Source/Core/ScreenSpaceEventHandler.js',
    'repo/packages/engine/Source/Core/ScreenSpaceEventType.js',
    'repo/packages/engine/Source/Core/KeyboardEventModifier.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
