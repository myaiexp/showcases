// Locale Lab: a booking screen in six languages, fitted and audited
import { setLocale } from '@chenglou/pretext';
import type { Mount } from '@/types.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { Audit } from './audit.ts';
import { buildBar, buildHandle, STEP } from './controls.ts';
import { Prepared } from './handles.ts';
import { Phone } from './phone.ts';
import { LANGS, MAX_SCREEN, MIN_SCREEN, SPECS, type Lang } from './spec.ts';
import './style.css';

const BEZEL = 14;
const GUTTER = 52;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

const mount: Mount = async (el, { preview, signal }) => {
  await loadFonts();
  if (signal.aborted) return () => {};
  const store = new Prepared();
  store.prepareLang('en'); // the first paint needs only the active language

  const ac = new AbortController();
  const root = document.createElement('div');
  root.className = 'll-root';
  root.tabIndex = 0;
  if (preview) root.classList.add('is-preview');
  el.append(root);

  let lang: Lang = 'en';
  let screen = 340;
  let size = { w: 0, h: 0 };
  let maxScreen = MAX_SCREEN;
  let side = false;
  let sheet = false;
  let raf = 0;
  let loop = 0;

  const bar = buildBar(
    root,
    {
      lang: (l) => setLang(l),
      step: (d) => setScreen(screen + d),
      audit: () => toggleSheet(!sheet),
    },
    ac.signal,
  );
  const zone = document.createElement('div');
  zone.className = 'll-zone';
  const device = document.createElement('div');
  device.className = 'll-device';
  zone.append(device);
  root.append(zone);
  const phone = new Phone(device);
  const handle = buildHandle(device, () => screen, (px) => setScreen(px), ac.signal);
  const audit = new Audit(root, (l, id) => {
    setLang(l);
    toggleSheet(false);
    phone.flash(id);
  }, () => toggleSheet(false));

  /** Fits every prepared language at this width: the whole audit costs one pass. */
  const apply = (): void => {
    const t0 = performance.now();
    store.prepareLang(lang); // a language asked for before its chunk ran is prepared now
    const all: Partial<Record<Lang, ReturnType<typeof store.fitAll>>> = {};
    for (const l of LANGS) if (store.has(l.code)) all[l.code] = store.fitAll(l.code, screen);
    const ms = performance.now() - t0;
    phone.render(lang, all[lang]!);
    audit.update(all, ms);
  };
  const schedule = (): void => {
    if (!raf) raf = requestAnimationFrame(() => ((raf = 0), apply()));
  };

  function setScreen(px: number, now = false, force = false): void {
    const next = clamp(Math.round(px), Math.min(MIN_SCREEN, maxScreen), maxScreen);
    if (next === screen && !force) return;
    screen = next;
    phone.setWidth(screen);
    bar.setWidth(screen);
    handle.setAttribute('aria-valuenow', String(screen));
    if (now) apply();
    else schedule();
  }
  function setLang(l: Lang): void {
    lang = l;
    bar.setLang(l);
    audit.setLang(l);
    apply();
  }
  function toggleSheet(open: boolean): void {
    sheet = open && !side;
    root.classList.toggle('is-sheet-open', sheet);
    bar.toggle.setAttribute('aria-pressed', String(sheet));
  }

  const layout = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w === 0 || h === 0) return;
    size = { w, h };
    side = w >= 720 || (preview && w >= 480);
    root.classList.toggle('is-side', side);
    root.classList.toggle('is-sheet', !side);
    root.classList.toggle('is-none', preview && !side);
    const auditW = side ? (preview ? 190 : Math.round(clamp(w * 0.3, 270, 380))) : 0;
    root.style.setProperty('--ll-audit-w', `${auditW}px`);
    maxScreen = clamp(w - auditW - BEZEL - GUTTER, 160, MAX_SCREEN);
    const rows = SPECS.length;
    audit.setRowHeight(!side ? 24 : preview ? clamp(Math.floor((h - 58) / rows), 8, 14) : clamp(Math.floor((h - 162) / rows), 12, 24));
    if (!side) toggleSheet(sheet);
    else toggleSheet(false);
    setScreen(screen, true, true);
    bar.setLang(lang);
    audit.setLang(lang);
  };
  screen = Math.min(390, MAX_SCREEN);
  layout();
  const ro = new ResizeObserver(() => {
    if (el.clientWidth !== size.w || el.clientHeight !== size.h) layout();
  });
  ro.observe(el);

  // The other languages are prepared one per tick after the first paint; the audit fills in as they finish.
  let chunk = 0;
  const pending = LANGS.map((l) => l.code).filter((c) => !store.has(c));
  const nextChunk = (): void => {
    chunk = 0;
    const code = pending.shift();
    if (!code) return;
    store.prepareLang(code);
    apply();
    if (pending.length) chunk = window.setTimeout(nextChunk, 0);
  };
  if (pending.length) chunk = window.setTimeout(nextChunk, 0);

  root.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= LANGS.length) setLang(LANGS[n - 1]!.code);
    else if (e.key === 'ArrowLeft') setScreen(screen - STEP);
    else if (e.key === 'ArrowRight') setScreen(screen + STEP);
    else return;
    e.preventDefault();
  }, { signal: ac.signal });
  root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }), { signal: ac.signal });

  // The preview has no pointer: the width sweeps, the language cycles, the screen scrolls.
  if (preview) {
    let last = 0;
    const tick = (t: number): void => {
      loop = requestAnimationFrame(tick);
      if (t - last < 33) return;
      last = t;
      const lo = Math.min(MIN_SCREEN, maxScreen);
      const next = LANGS[Math.floor(t / 3800) % LANGS.length]!.code;
      if (next !== lang) setLang(next);
      setScreen(lo + (maxScreen - lo) * (0.5 + 0.5 * Math.sin(t / 2300)), true);
      phone.scrollTo(0.5 + 0.5 * Math.sin(t / 5200 - 1.2));
    };
    loop = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(loop);
    clearTimeout(chunk);
    ro.disconnect();
    ac.abort();
    phone.destroy();
    audit.destroy();
    root.remove();
    setLocale();
  };
};

export default mount;
