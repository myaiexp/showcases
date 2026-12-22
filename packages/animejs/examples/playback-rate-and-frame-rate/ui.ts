// DOM helper: one lane with a circle and a value readout
export const buildLane = (title: string) => {
  const root = document.createElement('div');
  root.className = 'lane';
  const head = document.createElement('div');
  head.className = 'head';
  const label = document.createElement('span');
  label.className = 'label';
  label.textContent = title;
  const value = document.createElement('span');
  value.className = 'value';
  head.append(label, value);
  const track = document.createElement('div');
  track.className = 'track';
  const circle = document.createElement('div');
  circle.className = 'circle';
  track.append(circle);
  root.append(head, track);
  return { root, circle, value };
};
