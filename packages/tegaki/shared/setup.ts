// Page-wide Tegaki setup, run once: registers the harfbuzz shaper for every engine
//
// The shaper registry is one per page (TegakiEngine.registerShaper), so the gallery treats it
// the way the docs' Text Shaping guide does an app: register harfbuzz once at startup, before
// any engine exists. Every example then lays out ligatures, contextual alternates, Arabic
// joining and Devanagari conjuncts the same way whichever card mounted first. An example that
// wants the unshaped path passes `shaper: false`; none may call registerShaper itself.
import { TegakiEngine } from 'tegaki/core';
import harfbuzzShaper from 'tegaki/shaper-harfbuzz';

TegakiEngine.registerShaper(harfbuzzShaper);
