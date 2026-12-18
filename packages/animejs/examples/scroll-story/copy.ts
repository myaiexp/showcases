// The essay: six steps on the phases of a total solar eclipse
export interface StepCopy {
  /** Short name shown in the progress label. */
  name: string;
  title: string;
  body: string;
}

export const STEPS: StepCopy[] = [
  {
    name: 'Alignment',
    title: 'A shadow with an address',
    body: 'The Moon is about 400 times smaller than the Sun and about 400 times closer, so the two look almost exactly the same size. When they line up, the Moon\u2019s shadow lands on a narrow stripe of Earth.',
  },
  {
    name: 'First contact',
    title: 'The first bite',
    body: 'The Moon\u2019s leading edge touches the Sun\u2019s disc. A notch appears on one side and begins to grow. Nothing else changes yet: it is still bright daylight, and still unsafe to look at without eclipse glasses.',
  },
  {
    name: 'Partial phase',
    title: 'The light goes strange',
    body: 'Over the next hour the Sun thins to a crescent. Shadows sharpen, the air cools a few degrees, and sunlight falling through leaves throws hundreds of tiny crescents on the ground.',
  },
  {
    name: 'Totality',
    title: 'Day becomes dusk',
    body: 'Inside the shadow the Moon covers the whole disc. Twilight falls, planets and stars come out, and the Sun\u2019s outer atmosphere, the corona, shows as pearly streamers. It never lasts longer than about seven and a half minutes.',
  },
  {
    name: 'Diamond ring',
    title: 'One last bead of light',
    body: 'Sunlight slips through the valleys on the Moon\u2019s edge: Baily\u2019s beads, then a single point on a thin ring. Totality is over, and the glasses go back on.',
  },
  {
    name: 'Daylight',
    title: 'The Sun walks back out',
    body: 'The Moon slides off and the sky brightens within minutes. Somewhere on Earth a total eclipse comes around about every eighteen months, but any one place waits roughly 375 years for its turn.',
  },
];
