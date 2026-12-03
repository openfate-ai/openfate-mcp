import type { ZiweiChart } from './index';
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
export interface ZiweiPatternOptions {
  youthSetback?: boolean;
  yearOutcomes?: { age: number; outcome: 'favorable' | 'difficult' }[];
}
export interface ZiweiPatternRule extends PatternRule {
  variant: boolean;
}
export interface ZiweiPatternCheck extends PatternCheck {
  periods?: { index: number; ages: [number, number]; ref: string }[];
  annual?: { age: number; branch: string };
  observedAges?: number[];
}
export function listZiweiPatterns(): ZiweiPatternRule[];
export function detectZiweiPatterns(
  chart: ZiweiChart,
  options?: ZiweiPatternOptions,
): {
  profile: 'openfate-ziwei-patterns/1';
  matches: string[];
  pending: string[];
  signature: string;
};
export function explainZiweiPattern(
  chart: ZiweiChart,
  id: string,
  options?: ZiweiPatternOptions,
): ZiweiPatternRule & {
  profile: 'openfate-ziwei-patterns/1';
  status: PatternStatus;
  checks: ZiweiPatternCheck;
};
