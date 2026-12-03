export interface ZiweiInput {
  datetime: string;
  gender: 'male' | 'female';
  clock?: 'civil' | 'apparent-solar';
  longitude?: number;
  dayBoundary?: 'zi-23' | 'midnight';
  leapMonth?: 'split-halves' | 'same-month';
}
export { readZiweiChart, readZiweiSample, type ReadingChapter, type ZiweiReadingFacts } from './reading-types';
export interface Star {
  name: string;
  brightness: string | null;
  transformation: string | null;
}
export interface Transformation {
  type: string;
  star: string;
  palaceIndex: number;
  ref: string;
}
export interface Palace {
  index: number;
  name: string;
  stem: string;
  branch: string;
  isLife: boolean;
  isBody: boolean;
  majorStars: Star[];
  minorStars: Star[];
  auxiliaryStars: Star[];
  decadeAges: [number, number];
  trines: [number, number];
  opposite: number;
}
export interface ZiweiChart {
  profile: 'openfate-ziwei-natal/1';
  input: ZiweiInput;
  timing: {
    instant: string;
    offsetMinutes: number;
    clock: 'civil' | 'apparent-solar';
    clockDateTime: string;
    longitude: number | null;
    equationOfTimeMinutes: number | null;
    correctionSeconds: number;
    dayBoundary: 'zi-23' | 'midnight';
    rolledDate: boolean;
    placementDate: string;
    hourIndex: number;
    leapMonth: 'split-halves' | 'same-month';
  };
  lunar: { year: number; month: number; day: number; isLeap: boolean };
  lifePalaceIndex: number;
  bodyPalaceIndex: number;
  fiveElementsClass: string;
  transformations: Transformation[];
  palaces: Palace[];
}
export interface PalaceRef {
  index: number;
  name: string;
  branch: string;
  ref: string;
}
export function calculateZiweiChart(input: ZiweiInput): Promise<ZiweiChart>;
export function calculateZiweiCharts(inputs: ZiweiInput[]): Promise<ZiweiChart[]>;
export function inspectZiweiPalace(
  chart: ZiweiChart,
  index: number
): {
  palace: Palace;
  ref: string;
  trines: PalaceRef[];
  opposite: PalaceRef;
  transformations: Transformation[];
};
export * from './pattern-types';
