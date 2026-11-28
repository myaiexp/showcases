// A custom ShowcaseBadge character and processor, registered under a unique name
import {
  ACTION_TYPE,
  BaseComponentWithText,
  CharacterComponent,
  CommonStyleActionProcessor,
  CommonVisibilityActionProcessor,
  StoryFactory,
  VUtils,
  globalProcessorRegistry,
  Player,
  Story,
} from '@visactor/vstory';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { caption, captionIn, single, type Config } from '../../shared/comp-kit.ts';

const TYPE = 'ShowcaseBadge';

/* 1. A component on VRender: the ribbon badge. BaseComponentWithText brings the `text` option. */
class BadgeComponent extends BaseComponentWithText {
  static override defaultAttributes: Record<string, unknown> = {
    visible: true,
    textStyle: {},
    width: 160,
    height: 80,
    padding: { top: 0, bottom: 0, left: 0, right: 0 },
  };
  constructor(attributes: Record<string, unknown>, options?: { skipDefault?: boolean }) {
    const merged = VUtils.merge({}, BadgeComponent.defaultAttributes, attributes);
    super((options?.skipDefault ? attributes : merged) as never);
  }
  protected override render(): void {
    super.render();
    const {
      graphic = {},
      width,
      height,
    } = this.attribute as unknown as {
      graphic?: { fill?: string; star?: string };
      width: number;
      height: number;
    };
    const notch = Math.min(18, width / 6);
    this.createOrUpdateChild(
      'ribbon',
      {
        points: [
          { x: 0, y: 0 },
          { x: width, y: 0 },
          { x: width - notch, y: height / 2 },
          { x: width, y: height },
          { x: 0, y: height },
        ],
        closePath: true,
        fill: graphic.fill ?? '#6366f1',
        zIndex: 0,
      },
      'polygon',
    );
    this.createOrUpdateChild(
      'star',
      { x: 28, y: height / 2, symbolType: 'star', size: 26, fill: graphic.star ?? '#fde68a', zIndex: 1 },
      'symbol',
    );
  }
}

/* 2. The character that holds the component, as the docs' Lottie character does. */
class BadgeCharacter extends CharacterComponent<any, any> {
  static type = TYPE;
  // BaseGraphic is the runtime that turns `position`, `graphic`, `text` and `panel` into attributes
  static RuntimeMap = { BaseGraphic: true };
  protected override createAndAddGraphic(attribute: any): void {
    this._graphic = new BadgeComponent(attribute as never) as never;
    this.canvas.addGraphic(this._graphic);
  }
  protected override getDefaultAttribute() {
    return { ...super.getDefaultAttribute(), width: 160, height: 80 } as never;
  }
  override show(): void {
    (this._graphic as never as { setAttribute(k: string, v: unknown): void }).setAttribute(
      'visibleAll',
      true,
    );
  }
  override hide(): void {
    (this._graphic as never as { setAttribute(k: string, v: unknown): void }).setAttribute(
      'visibleAll',
      false,
    );
  }
}

/* 3. A processor: appear/disappear with an extra `dropIn` effect; the rest reuse the common ones. */
const dropIn = {
  setInitAttributes(g: any, _params: unknown, appearing: boolean) {
    if (appearing) g.setAttributes({ dy: -90, opacity: 0 });
  },
  run(g: any, params: { duration: number; easing: never }, appearing: boolean) {
    g.animate().to(
      appearing ? { dy: 0, opacity: 1 } : { dy: 90, opacity: 0 },
      params.duration,
      params.easing,
    );
    return true;
  },
};
class BadgeVisibilityProcessor extends CommonVisibilityActionProcessor {
  override getEffectInstance(effect: string, appearing: boolean): any {
    return effect === 'dropIn' ? dropIn : super.getEffectInstance(effect, appearing);
  }
}

let registered = false;
function registerBadge(): void {
  if (registered) return;
  registered = true;
  StoryFactory.registerCharacter(TYPE, BadgeCharacter as never);
  globalProcessorRegistry.registerProcessor(TYPE, {
    [ACTION_TYPE.APPEAR]: new BadgeVisibilityProcessor(),
    [ACTION_TYPE.DISAPPEAR]: new BadgeVisibilityProcessor(),
    [ACTION_TYPE.STYLE]: new CommonStyleActionProcessor(),
  });
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  registerBadge();

  const badge = (id: string, top: number, fill: string, text: string): Config =>
    ({
      type: TYPE,
      id,
      zIndex: 1,
      position: { left: 220, top, width: 200, height: 70 },
      options: {
        graphic: { fill },
        text: {
          text,
          fontSize: 24,
          fontWeight: 'bold',
          fill: '#ffffff',
          textAlign: 'center',
          textBaseline: 'middle',
        },
        padding: { left: 50, right: 24, top: 0, bottom: 0 },
      },
    }) as Config;
  const items: [string, number, string, string][] = [
    ['b0', 30, '#6366f1', 'Gold'],
    ['b1', 130, '#f97316', 'Silver'],
    ['b2', 230, '#10b981', 'Bronze'],
  ];
  const dsl = single(
    [...items.map((i) => badge(...i)), caption('StoryFactory.registerCharacter + globalProcessorRegistry')],
    [
      captionIn,
      ...items.map(([id], i) => ({
        characterId: id,
        characterActions: [
          {
            action: 'appear',
            startTime: 200 + i * 500,
            payload: { animation: { effect: 'dropIn', duration: 800, easing: 'bounceOut' } },
          },
          {
            action: 'disappear',
            startTime: 3200 + i * 200,
            payload: { animation: { effect: 'dropIn', duration: 500, easing: 'quadOut' } },
          },
        ],
      })),
    ],
  );
  const story = new Story(dsl, {
    dom: stage.dom,
    width: 640,
    height: 400,
    scaleX: 'auto',
    scaleY: 'auto',
    background: '#f4f5f9',
  });
  const player = new Player(story);
  stage.own(story, player);
  story.init(player);
  stage.play(player, 500);
  return () => stage.dispose();
};

export default mount;
