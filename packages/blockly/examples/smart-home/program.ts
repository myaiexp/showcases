// Smart Home Rules' starting rules, as a saved workspace

const light = (room: string, level: number, next?: object) => ({
  type: 'smart_home_light',
  fields: { ROOM: room, LEVEL: level },
  ...(next ? { next: { block: next } } : {}),
});
const night = (inner: object) => ({ type: 'smart_home_if_night', inputs: { DO: { block: inner } } });

export const program = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'smart_home_when_clock',
        x: 20,
        y: 20,
        fields: { HOUR: 7 },
        inputs: { DO: { block: light('KITCHEN', 80, { type: 'smart_home_heating', fields: { TEMP: 21 } }) } },
      },
      {
        type: 'smart_home_when_motion',
        x: 20,
        y: 160,
        fields: { ROOM: 'HALL' },
        inputs: { DO: { block: night(light('HALL', 30)) } },
      },
      {
        type: 'smart_home_when_motion',
        x: 20,
        y: 300,
        fields: { ROOM: 'LIVING' },
        inputs: { DO: { block: light('LIVING', 70) } },
      },
      {
        type: 'smart_home_when_motion',
        x: 360,
        y: 20,
        fields: { ROOM: 'BEDROOM' },
        inputs: { DO: { block: night(light('BEDROOM', 20)) } },
      },
      {
        type: 'smart_home_when_clock',
        x: 360,
        y: 180,
        fields: { HOUR: 23 },
        inputs: { DO: { block: { type: 'smart_home_all_off', next: { block: { type: 'smart_home_heating', fields: { TEMP: 17 } } } } } },
      },
    ],
  },
};
