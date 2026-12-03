export type HouseSystem = 'whole-sign' | 'equal';
export { readWesternChart, readWesternSample, type ReadingChapter, type WesternReadingFacts } from './reading-types';
export type Body =
  | 'Sun'
  | 'Moon'
  | 'Mercury'
  | 'Venus'
  | 'Mars'
  | 'Jupiter'
  | 'Saturn'
  | 'Uranus'
  | 'Neptune'
  | 'Pluto';
export interface WesternInput {
  datetime: string;
  latitude?: number;
  longitude?: number;
  houseSystem?: HouseSystem;
  orb?: number;
}
export interface AngleSet {
  ascendant: number;
  midheaven: number;
  descendant: number;
  imumCoeli: number;
}
export interface Cusp {
  house: number;
  longitude: number;
}
export interface Position {
  body: Body;
  longitude: number;
  latitude: number;
  sign: string;
  degreeInSign: number;
  speedDegPerDay: number;
  motion: 'direct' | 'retrograde' | 'stationary';
  house: number | null;
}
export interface Aspect {
  type: 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition';
  angle: number;
  separation: number;
  orb: number;
  bodies: [Body, Body];
  refs: [string, string];
}
export interface WesternChart {
  profile: 'openfate-western-natal/1';
  instant: string;
  input: WesternInput;
  policy: {
    ephemeris: string;
    zodiac: 'tropical';
    frame: 'geocentric-true-ecliptic-of-date';
    houseSystem: HouseSystem | null;
    orbDegrees: number;
  };
  angles: AngleSet | null;
  houses: Cusp[];
  positions: Position[];
  aspects: Aspect[];
}
export function calculateWesternChart(input: WesternInput): WesternChart;
export function compareWesternHouses(
  input: WesternInput & { latitude: number; longitude: number }
): {
  profile: 'openfate-western-natal/1';
  instant: string;
  angles: AngleSet;
  wholeSignCusps: Cusp[];
  equalCusps: Cusp[];
  positions: { body: Body; longitude: number; wholeSignHouse: number; equalHouse: number }[];
};
export * from './pattern-types';
