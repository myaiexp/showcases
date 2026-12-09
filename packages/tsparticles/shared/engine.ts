// Registers every tsParticles plugin, preset and palette once per page
//
// tsParticles has one engine per page (`tsParticles`), and it closes registration when it
// initialises, which the first `tsParticles.load()` does (TSP-1003 after that). Cards mount
// in any order, so the gallery registers everything its examples use up front, and every
// example's stage awaits this before it loads. An example that registers its own shape,
// preset or plugin runs on a fresh engine of its own instead (shared/fresh-engine.ts).
import { tsParticles } from '@tsparticles/engine';
import { loadAll } from '@tsparticles/all';
import { confetti } from '@tsparticles/confetti';
import { fireworks } from '@tsparticles/fireworks';
import { particles } from '@tsparticles/particles';
import { ribbons } from '@tsparticles/ribbons';
import { loadAmbientPreset } from '@tsparticles/preset-ambient';
import { loadBigCirclesPreset } from '@tsparticles/preset-big-circles';
import { loadBubblesPreset } from '@tsparticles/preset-bubbles';
import { loadConfettiPreset } from '@tsparticles/preset-confetti';
import { loadConfettiCannonPreset } from '@tsparticles/preset-confetti-cannon';
import { loadConfettiExplosionsPreset } from '@tsparticles/preset-confetti-explosions';
import { loadConfettiFallingPreset } from '@tsparticles/preset-confetti-falling';
import { loadConfettiParadePreset } from '@tsparticles/preset-confetti-parade';
import { loadFirePreset } from '@tsparticles/preset-fire';
import { loadFireflyPreset } from '@tsparticles/preset-firefly';
import { loadFireworksPreset } from '@tsparticles/preset-fireworks';
import { loadFountainPreset } from '@tsparticles/preset-fountain';
import { loadHyperspacePreset } from '@tsparticles/preset-hyperspace';
import { loadLinksPreset } from '@tsparticles/preset-links';
import { loadMatrixPreset } from '@tsparticles/preset-matrix';
import { loadMeteorsPreset } from '@tsparticles/preset-meteors';
import { loadPartyPreset } from '@tsparticles/preset-party';
import { loadSeaAnemonePreset } from '@tsparticles/preset-sea-anemone';
import { loadSnowPreset } from '@tsparticles/preset-snow';
import { loadSquaresPreset } from '@tsparticles/preset-squares';
import { loadStarsPreset } from '@tsparticles/preset-stars';
import { loadTrianglesPreset } from '@tsparticles/preset-triangles';
import { loadAuroraBorealisPalette } from '@tsparticles/palette-aurora-borealis';
import { loadBioluminescencePalette } from '@tsparticles/palette-bioluminescence';
import { loadBokehGoldPalette } from '@tsparticles/palette-bokeh-gold';
import { loadCherryBlossomPalette } from '@tsparticles/palette-cherry-blossom';
import { loadDeepOceanPalette } from '@tsparticles/palette-deep-ocean';
import { loadEmbersAndAshPalette } from '@tsparticles/palette-embers-and-ash';
import { loadNebulaPalette } from '@tsparticles/palette-nebula';
import { loadVaporwavePalette } from '@tsparticles/palette-vaporwave';

let ready: Promise<void> | undefined;

async function registerAll(): Promise<void> {
  const engine = tsParticles;
  // The one-call bundles queue their own plugin loaders on first use; init() queues them now.
  await Promise.all([confetti.init(), fireworks.init(), particles.init(), ribbons.init()]);
  await Promise.all([
    loadAll(engine),
    loadAmbientPreset(engine),
    loadBigCirclesPreset(engine),
    loadBubblesPreset(engine),
    loadConfettiPreset(engine),
    loadConfettiCannonPreset(engine),
    loadConfettiExplosionsPreset(engine),
    loadConfettiFallingPreset(engine),
    loadConfettiParadePreset(engine),
    loadFirePreset(engine),
    loadFireflyPreset(engine),
    loadFireworksPreset(engine),
    loadFountainPreset(engine),
    loadHyperspacePreset(engine),
    loadLinksPreset(engine),
    loadMatrixPreset(engine),
    loadMeteorsPreset(engine),
    loadPartyPreset(engine),
    loadSeaAnemonePreset(engine),
    loadSnowPreset(engine),
    loadSquaresPreset(engine),
    loadStarsPreset(engine),
    loadTrianglesPreset(engine),
    loadAuroraBorealisPalette(engine),
    loadBioluminescencePalette(engine),
    loadBokehGoldPalette(engine),
    loadCherryBlossomPalette(engine),
    loadDeepOceanPalette(engine),
    loadEmbersAndAshPalette(engine),
    loadNebulaPalette(engine),
    loadVaporwavePalette(engine),
  ]);
  await engine.init();
}

/** Resolves once every plugin is registered and the page's engine is initialised. */
export function particlesReady(): Promise<void> {
  ready ??= registerAll().catch((err: unknown) => {
    ready = undefined;
    throw err;
  });
  return ready;
}
