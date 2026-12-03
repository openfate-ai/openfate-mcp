import type { WesternChart, Position, Aspect, HouseSystem } from './index';
export interface WesternReadingFacts {
  ascendant: { sign: string; longitude: number };
  midheaven: { sign: string; longitude: number };
  houseSystem: HouseSystem;
  orb: number;
  positions: Pick<Position, 'body' | 'sign' | 'longitude' | 'house' | 'motion'>[];
  aspects: Pick<Aspect, 'bodies' | 'type' | 'separation' | 'orb'>[];
}
export interface ReadingChapter {
  id: string;
  title: string;
  rule: string;
  text: string;
  refs: string[];
}
export function readWesternChart(chart: WesternChart): {
  edition: 'western-readings/1';
  chart: WesternReadingFacts;
  chapters: ReadingChapter[];
};
export function readWesternSample(id: string): ReturnType<typeof readWesternChart> & { id: string };
