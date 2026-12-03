import type { ZiweiChart } from './index';
export interface ReadingPalace {
  name: string;
  branch: string;
  stars: string[];
  changes: string[];
  ages: [number, number];
  opposite: number;
  trines: [number, number];
}
export interface ZiweiReadingFacts {
  lunar: ZiweiChart['lunar'];
  life: number;
  body: number;
  bureau: string;
  palaces: ReadingPalace[];
}
export interface ReadingChapter {
  id: string;
  title: string;
  rule: string;
  text: string;
  refs: string[];
}
export function readZiweiChart(chart: ZiweiChart): {
  edition: 'ziwei-readings/1';
  chart: ZiweiReadingFacts;
  chapters: ReadingChapter[];
};
export function readZiweiSample(
  id: string,
): Promise<ReturnType<typeof readZiweiChart> & { id: string }>;
