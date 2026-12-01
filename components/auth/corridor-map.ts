// The projection public/auth/map-dots.png was drawn with (1600 × 2000, from Natural Earth land outlines).
// Pins are placed with the same numbers, so they land on the right dots; change both together.
const LON0 = -84;
const LAT1 = 68;
const K = Math.cos((40 * Math.PI) / 180);
const SCALE = 18.33;

export const MAP_WIDTH = 1600;
export const MAP_HEIGHT = 2000;

export const project = (lat: number, lon: number) => ({
  x: (lon - LON0) * K * SCALE,
  y: (LAT1 - lat) * SCALE,
});

export const DESTINATION = project(13.45, -16.58); // Banjul

/** The corridors into The Gambia; a chip names the currency on three of them. */
export const ORIGINS: { city: string; at: { x: number; y: number }; currency: string | null }[] = [
  { city: "New York", at: project(40.71, -74), currency: "USD" },
  { city: "London", at: project(51.5, -0.13), currency: "GBP" },
  { city: "Madrid", at: project(40.42, -3.7), currency: "EUR" },
  { city: "Berlin", at: project(52.52, 13.4), currency: null },
  { city: "Stockholm", at: project(59.33, 18.07), currency: null },
];

/**
 * A gentle arc from origin to Banjul. The control point sits off the midpoint, at right angles to the
 * route, so each route bows and the European ones fan apart instead of bunching.
 */
export const arcFor = (from: { x: number; y: number }) => {
  const to = DESTINATION;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  // A unit normal to the route. Mostly east–west routes bow north, like flight paths; mostly
  // north–south ones bow west, out over the ocean.
  let normalX = -dy / length;
  let normalY = dx / length;
  const isEastWest = Math.abs(dx) > Math.abs(dy);
  const pointsWrongWay = isEastWest ? normalY > 0 : normalX > 0;
  if (pointsWrongWay) {
    normalX = -normalX;
    normalY = -normalY;
  }
  const bow = length * 0.2;
  const control = { x: (from.x + to.x) / 2 + normalX * bow, y: (from.y + to.y) / 2 + normalY * bow };
  // The chip sits on the curve's middle (t = 0.5 of a quadratic).
  const chip = { x: 0.25 * from.x + 0.5 * control.x + 0.25 * to.x, y: 0.25 * from.y + 0.5 * control.y + 0.25 * to.y };
  return { path: `M ${from.x} ${from.y} Q ${control.x} ${control.y} ${to.x} ${to.y}`, chip };
};
