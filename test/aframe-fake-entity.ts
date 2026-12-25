// Gives happy-dom's elements the parts of A-Frame's entity API that examples call, and reports each call

type Data = Record<string, unknown>;

/** 'a: 1; b: x' as A-Frame parses it; any other value as it is. */
function parsed(value: unknown): unknown {
  if (typeof value !== 'string' || !value.includes(':')) return value;
  return Object.fromEntries(value.split(';').filter((s) => s.trim()).map((s) => [s.slice(0, s.indexOf(':')).trim(), s.slice(s.indexOf(':') + 1).trim()]));
}
const empty = (): Data => ({});
const noStates = (): Set<string> => new Set();
const text = (value: unknown): string => (typeof value === 'string' ? value : JSON.stringify(value));

/**
 * Patches HTMLElement for `a-*` elements until the returned function runs. Components have data but no
 * behavior: nothing renders, no component's init or update runs, and only emit() sends events.
 */
export function fakeEntities(report: (call: string) => void): () => void {
  const { setAttribute, getAttribute, removeAttribute } = Element.prototype;
  const proto = HTMLElement.prototype as unknown as Data;
  const isEntity = (el: Element): boolean => el.tagName.startsWith('A-');
  const object3Ds = new WeakMap<object, Data>();
  const maps = new WeakMap<object, Data>();
  const states = new WeakMap<object, Set<string>>();
  const of = <T>(store: WeakMap<object, T>, el: object, make: () => T): T => {
    if (!store.has(el)) store.set(el, make());
    return store.get(el)!;
  };
  /** A component's data: the attribute, which these fakes keep up to date as JSON. */
  const read = (el: Element, name: string): unknown => {
    const raw = getAttribute.call(el, name);
    return raw?.startsWith('{') ? JSON.parse(raw) : parsed(raw);
  };
  const said = (el: Element, call: string, args: readonly unknown[] = []): void => report(`${el.tagName.toLowerCase()}#${el.id}.${call}(${args.map(text).join(', ')})`);

  const patches: PropertyDescriptorMap = {
    setAttribute: {
      value(this: Element, name: string, a: unknown, b?: unknown) {
        if (!isEntity(this)) return setAttribute.call(this, name, a as string);
        const now = read(this, name);
        const old = now && typeof now === 'object' ? now : {};
        const next = parsed(a);
        const isProperty = typeof a === 'string' && b !== undefined;
        const merged = isProperty ? { ...old, [a]: b } : next && typeof next === 'object' ? { ...(b === true ? {} : old), ...next } : next;
        setAttribute.call(this, name, text(merged));
      },
    },
    getAttribute: {
      value(this: Element, name: string) {
        return isEntity(this) ? read(this, name) : getAttribute.call(this, name);
      },
    },
    removeAttribute: {
      value(this: Element, name: string, property?: string) {
        if (property === undefined) return removeAttribute.call(this, name);
        const data = { ...(read(this, name) as Data) };
        delete data[property];
        setAttribute.call(this, name, JSON.stringify(data));
      },
    },
    systems: { get(this: Element) { return { light: { setupDefaultLights: () => said(this, 'setupDefaultLights') } }; } },
    emit: {
      value(this: Element, type: string, detail?: unknown, bubbles = true) {
        said(this, 'emit', [type, bubbles]);
        this.dispatchEvent(new CustomEvent(type, { detail, bubbles }));
      },
    },
    components: {
      get(this: Element) {
        const pool = { requestEntity: () => document.createElement('a-entity'), returnEntity: (el: Element) => said(el, 'returned') };
        const reflection = { cubeCamera: {}, cubeRenderTarget: {} };
        return Object.fromEntries(this.getAttributeNames().map((name) => [name, { data: read(this, name), schema: read(this, name) ?? {}, ...pool, ...reflection }]));
      },
    },
    object3D: { get(this: Element) { return of(object3Ds, this, () => ({ type: 'Group', visible: true, position: { x: 0, y: 0, z: 0 }, children: [] })); } },
    object3DMap: { get(this: Element) { return of(maps, this, empty); } },
    getObject3D: { value(this: Element, name: string) { return of(maps, this, empty)[name]; } },
    setObject3D: { value(this: Element, name: string, object: unknown) { said(this, 'setObject3D', [name]); of(maps, this, empty)[name] = object; } },
    removeObject3D: { value(this: Element, name: string) { said(this, 'removeObject3D', [name]); delete of(maps, this, empty)[name]; } },
    addState: { value(this: Element, name: string) { said(this, 'addState', [name]); of(states, this, noStates).add(name); } },
    removeState: { value(this: Element, name: string) { said(this, 'removeState', [name]); of(states, this, noStates).delete(name); } },
    is: { value(this: Element, name: string) { return of(states, this, noStates).has(name); } },
    states: { get(this: Element) { return [...of(states, this, noStates)]; } },
  };
  for (const method of ['pause', 'play', 'flushToDOM', 'destroy'])
    patches[method] = { value(this: Element, ...args: unknown[]) { said(this, method, args); } };

  const before = new Map(Object.keys(patches).map((name) => [name, Object.getOwnPropertyDescriptor(proto, name)]));
  for (const [name, patch] of Object.entries(patches)) Object.defineProperty(proto, name, { configurable: true, ...patch });
  return () => {
    for (const [name, own] of before) {
      if (own) Object.defineProperty(proto, name, own);
      else delete proto[name];
    }
  };
}
