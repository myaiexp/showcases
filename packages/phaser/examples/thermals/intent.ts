// Thermals: what a pilot (human or autopilot) can ask for in a tick

export interface Intent {
  /** Dive: nose down, gain speed. Released, the glider pulls up. */
  hold: boolean;
}

export const NO_INTENT: Intent = { hold: false };
