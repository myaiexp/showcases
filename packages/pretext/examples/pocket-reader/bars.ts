// The reader chrome: top bar, and bottom bar with type, theme and scrubber
export type BarState = {
  chapter: string;
  cur: number;
  shown: number;
  count: number;
  starts: number[];
  canSmaller: boolean;
  canLarger: boolean;
};

export type BarHandlers = {
  smaller(): void;
  larger(): void;
  theme(): void;
  scrub(page: number): void;
  touched(): void;
};

export type Bars = {
  update(s: BarState): void;
  visible(): boolean;
  show(): void;
  hide(): void;
  destroy(): void;
};

function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls: string,
  parent: HTMLElement,
  text?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent.append(e);
  return e;
}

export function createBars(
  root: HTMLElement,
  title: string,
  h: BarHandlers,
): Bars {
  const top = make("div", "pr-bar pr-top", root);
  make("span", "pr-book", top, title);
  const chapter = make("span", "pr-chap", top);

  const bottom = make("div", "pr-bar pr-bottom", root);
  const button = (
    cls: string,
    label: string,
    text: string,
    fn: () => void,
  ): HTMLButtonElement => {
    const b = make("button", `pr-btn ${cls}`, bottom, text);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", fn);
    return b;
  };
  const smaller = button("pr-sm", "Smaller type", "A", h.smaller);
  const larger = button("pr-lg", "Larger type", "A", h.larger);
  button("pr-theme", "Change theme", "", h.theme);

  const scrub = make("div", "pr-scrub", bottom);
  const input = make("input", "pr-range", scrub);
  input.type = "range";
  input.min = "0";
  input.step = "1";
  input.setAttribute("aria-label", "Page");
  const ticks = make("div", "pr-ticks", scrub);
  const count = make("span", "pr-count", bottom);

  const onInput = (): void => h.scrub(Number(input.value));
  input.addEventListener("input", onInput);
  // Anything the reader touches in a bar keeps the bars up a little longer.
  const touched = (): void => h.touched();
  for (const bar of [top, bottom]) {
    bar.addEventListener("pointerdown", touched);
    bar.addEventListener("focusin", touched);
  }

  let tickKey = "";
  return {
    update(s) {
      chapter.textContent = s.chapter;
      const last = Math.max(1, s.count - 1);
      input.max = String(s.count - 1);
      input.value = String(s.cur);
      input.style.setProperty("--pr-fill", `${(s.cur / last) * 100}%`);
      count.textContent = `${s.shown === s.cur + 1 ? s.cur + 1 : `${s.cur + 1}\u2013${s.shown}`} / ${s.count}`;
      smaller.disabled = !s.canSmaller;
      larger.disabled = !s.canLarger;
      const key = `${s.count}|${s.starts.join(",")}`;
      if (key !== tickKey) {
        tickKey = key;
        ticks.replaceChildren(
          ...s.starts.slice(1).map((p) => {
            const t = document.createElement("i");
            t.style.setProperty("--f", String(p / last));
            return t;
          }),
        );
      }
    },
    visible: () => !top.classList.contains("pr-off"),
    show: () => [top, bottom].forEach((b) => b.classList.remove("pr-off")),
    hide: () => {
      if (
        top.contains(document.activeElement) ||
        bottom.contains(document.activeElement)
      )
        root.focus({ preventScroll: true });
      [top, bottom].forEach((b) => b.classList.add("pr-off"));
    },
    destroy() {
      input.removeEventListener("input", onInput);
      top.remove();
      bottom.remove();
    },
  };
}
