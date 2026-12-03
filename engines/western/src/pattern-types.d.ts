import type { WesternChart, Body } from './index';
export type PatternStatus = 'matched' | 'miss' | 'needs-input';
export interface PatternRule {
  id: string;
  name: string;
  group: string;
  reading: string;
  aliases: string[];
  source: string | null;
}
export interface PatternCheck {
  label: string;
  status: PatternStatus;
  refs?: string[];
  children?: PatternCheck[];
  value?: number | string | number[] | string[][];
}
export interface WesternPatternRule extends PatternRule {
  english: string;
  edges?: [number, number, number][];
}
export interface WesternPatternOptions {
  majorOrb?: number;
  minorOrb?: number;
}
export interface WesternPatternCheck extends PatternCheck {
  angle?: number;
  separation?: number;
  deviation?: number;
  orb?: number;
}
export interface WesternPatternInstance {
  bodies: Body[];
  checks: WesternPatternCheck[];
}
export function listWesternPatterns(): WesternPatternRule[];
export function detectWesternPatterns(
  chart: WesternChart,
  options?: WesternPatternOptions,
): { profile: 'openfate-western-patterns/1'; matches: string[]; pending: string[] };
export function explainWesternPattern(
  chart: WesternChart,
  id: string,
  options?: WesternPatternOptions,
): WesternPatternRule & {
  profile: 'openfate-western-patterns/1';
  majorOrb: number;
  minorOrb: number;
  status: PatternStatus;
  instances: WesternPatternInstance[];
  closest?: WesternPatternInstance;
  checks?: WesternPatternCheck[];
};
