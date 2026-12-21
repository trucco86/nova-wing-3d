// Stage 1 only: painted architectural materials and distinct self-lit signage.
// The three neighborhoods repeat with the physical 1,900-unit street tiles.
export const CITY_NEON_DISTRICTS = [
  {
    name: 'corporate',
    z: -280,
    color: '#4ce8f2',
    secondary: '#51dfbd',
    walls: ['#426e80', '#749c9d', '#b2ada1', '#456f75', '#92a9ba', '#788d9e'],
    brands: [0, 9],
  },
  {
    name: 'entertainment',
    z: -865,
    color: '#c09aff',
    secondary: '#ff947e',
    walls: ['#777799', '#9c746a', '#a8a6ad', '#645a81', '#b59780', '#777e9f'],
    brands: [1, 7],
  },
  {
    name: 'transport',
    z: -1450,
    color: '#ffc16d',
    secondary: '#65e3b8',
    walls: ['#8c775d', '#567d82', '#b2a38c', '#647e94', '#897a6a', '#8b9d9a'],
    brands: [5, 6],
  },
];

export function cityNeonDistrict(z) {
  return CITY_NEON_DISTRICTS[z > -640 ? 0 : z > -1270 ? 1 : 2];
}

export const CITY_NEON_ACCENTS = CITY_NEON_DISTRICTS.flatMap(({ color, secondary }) => [
  color,
  secondary,
]);
