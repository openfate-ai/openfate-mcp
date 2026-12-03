import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  calculateZiweiChart,
  inspectZiweiPalace,
  readZiweiSample,
  listZiweiPatterns,
  detectZiweiPatterns,
  explainZiweiPattern,
} from '#ziwei';
import {
  calculateWesternChart,
  compareWesternHouses,
  readWesternSample,
  listWesternPatterns,
  detectWesternPatterns,
  explainWesternPattern,
} from '#western';
import { z } from 'zod';

const datetime = z
  .string()
  .max(25)
  .describe(
    'Gregorian birth time with a known offset or Z. Western charts start in 1900, Zi Wei on 1900-01-31. Both end in 2099.',
  );
const longitude = z.number().min(-180).max(180).describe('Longitude in degrees, east positive.');
const latitude = z.number().min(-90).max(90).describe('Latitude in degrees, north positive.');
const ziwei = z
  .object({
    datetime,
    gender: z.enum(['female', 'male']).describe('Traditional luck-cycle direction input.'),
    clock: z
      .enum(['civil', 'apparent-solar'])
      .optional()
      .describe('Civil by default. Apparent solar time requires longitude.'),
    longitude: longitude.optional(),
    dayBoundary: z.enum(['zi-23', 'midnight']).optional(),
    leapMonth: z.enum(['split-halves', 'same-month']).optional(),
  })
  .strict();
const western = z
  .object({
    datetime,
    longitude: longitude.optional(),
    latitude: latitude.optional(),
    houseSystem: z.enum(['whole-sign', 'equal']).optional(),
    orb: z
      .number()
      .min(0)
      .max(12)
      .optional()
      .describe('Uniform major-aspect orb in degrees. Defaults to 6.'),
  })
  .strict();
const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

async function result<T>(engine: string, calculate: () => Promise<T> | T) {
  try {
    const output = {
      data: await calculate(),
      attribution: { brand: 'OpenFate.ai', url: 'https://openfate.ai', engine },
    };
    return {
      content: [{ type: 'text' as const, text: JSON.stringify(output) }],
      structuredContent: output,
    };
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return { isError: true, content: [{ type: 'text' as const, text: error.message }] };
  }
}

type Book = Awaited<ReturnType<typeof readZiweiSample>> | ReturnType<typeof readWesternSample>;

function selectChapter(book: Book, topic: string, repo: string) {
  const chapter = book.chapters.find((candidate) => candidate.id === topic);
  if (!chapter) throw new RangeError('Unknown chapter.');
  const query = new URLSearchParams({
    date: book.id.slice(0, 10),
    hour: String(Number(book.id.slice(11, 13))),
    chapter: topic,
  });
  const gender = book.id.split('/')[1];
  if (gender) query.set('gender', gender);
  return {
    sampleId: book.id,
    edition: book.edition,
    license: 'CC BY 4.0',
    chart: book.chart,
    chapter,
    readerUrl: 'https://openfate-ai.github.io/' + repo + '/#' + query,
  };
}

export function registerNatalTools(server: McpServer) {
  server.registerTool(
    'detect_ziwei_patterns',
    {
      title: 'Classify a Zi Wei chart against 83 published pattern rules',
      description:
        'Use mode catalog without a birth time for all IDs. Supply a birth time and cycle direction to return all matches. Set patternId to explain one result with references into the returned natal chart. Two classical rules accept optional biographical observations.',
      inputSchema: ziwei.partial({ datetime: true, gender: true }).extend({
        mode: z.enum(['chart', 'catalog']).optional(),
        patternId: z.string().max(80).optional(),
        youthSetback: z.boolean().optional(),
        yearOutcomes: z
          .array(
            z
              .object({
                age: z.number().int().min(1).max(150),
                outcome: z.enum(['favorable', 'difficult']),
              })
              .strict(),
          )
          .max(150)
          .optional(),
      }),
      annotations,
    },
    ({ mode, patternId, youthSetback, yearOutcomes, datetime, gender, ...input }) =>
      result('@openfate/ziwei-engine', async () => {
        const catalog = listZiweiPatterns();
        if (mode === 'catalog') return { catalog };
        if (!datetime || !gender)
          throw new RangeError(
            'Supply datetime and gender for a natal chart, or set mode to catalog.',
          );
        const chart = await calculateZiweiChart({ ...input, datetime, gender });
        const options = { youthSetback, yearOutcomes };
        if (patternId) return { chart, pattern: explainZiweiPattern(chart, patternId, options) };
        const result = detectZiweiPatterns(chart, options);
        return {
          ...result,
          matchedRules: catalog
            .filter((r) => result.matches.includes(r.id))
            .map(({ id, name }) => ({ id, name })),
          atlas: 'https://openfate-ai.github.io/ziwei-engine/atlas/',
        };
      }),
  );
  server.registerTool(
    'detect_western_patterns',
    {
      title: 'Find and measure 36 Western natal chart patterns',
      description:
        'Use mode catalog to list IDs. Given a birth time, find aspect figures, stelliums and whole-chart distributions. Set patternId for all matching planet groups, exact angular separations, or the closest failed figure. Coordinates enable house stelliums.',
      inputSchema: western.partial({ datetime: true }).extend({
        mode: z.enum(['chart', 'catalog']).optional(),
        patternId: z.string().max(80).optional(),
        minorOrb: z.number().min(0).max(5).optional(),
      }),
      annotations,
    },
    ({ mode, patternId, minorOrb, datetime, ...input }) =>
      result('@openfate/astrology-engine', () => {
        const catalog = listWesternPatterns();
        if (mode === 'catalog') return { catalog };
        if (!datetime)
          throw new RangeError('Supply datetime for a natal chart, or set mode to catalog.');
        const chart = calculateWesternChart({ ...input, datetime });
        if (patternId)
          return { chart, pattern: explainWesternPattern(chart, patternId, { minorOrb }) };
        const result = detectWesternPatterns(chart, { minorOrb });
        return {
          ...result,
          matchedRules: catalog
            .filter((r) => result.matches.includes(r.id))
            .map(({ id, name, english }) => ({ id, name, english })),
          atlas: 'https://openfate-ai.github.io/astrology-engine/atlas/',
        };
      }),
  );
  server.registerTool(
    'read_ziwei_chapter',
    {
      title: 'Read a published Zi Wei chapter',
      description:
        'Read one of thirteen Traditional Chinese chapters in a sampled Zi Wei chart. Returns the text, rule, compact chart, evidence paths and a link to the same page in the public reader.',
      inputSchema: z
        .object({
          sampleId: z
            .string()
            .max(36)
            .describe(
              'YYYY-MM-DDTHH:30:00+08:00/female or /male, even hours 00–22, from 1900-01-31 through 2026-12-03.',
            ),
          topic: z.enum([
            'life',
            'siblings',
            'partnership',
            'mentoring',
            'resources',
            'rhythm',
            'away',
            'allies',
            'work',
            'home',
            'rest',
            'elders',
            'life-body',
          ]),
        })
        .strict(),
      annotations,
    },
    ({ sampleId, topic }) =>
      result('@openfate/ziwei-engine', async () =>
        selectChapter(await readZiweiSample(sampleId), topic, 'ziwei-engine'),
      ),
  );

  server.registerTool(
    'read_western_chapter',
    {
      title: 'Read a published Western astrology chapter',
      description:
        'Read one of thirteen Traditional Chinese chapters at a sampled hour. Returns the full text, rule and chart evidence. The edition uses Taipei coordinates, a fixed +08:00 offset, Whole Sign houses and a 6-degree orb.',
      inputSchema: z
        .object({
          sampleId: z
            .string()
            .max(25)
            .describe(
              'YYYY-MM-DDTHH:30:00+08:00, any hour 00–23, from 1900-01-31 through 2026-12-03.',
            ),
          topic: z.enum([
            'sun',
            'moon',
            'mercury',
            'venus',
            'mars',
            'jupiter',
            'saturn',
            'uranus',
            'neptune',
            'pluto',
            'ascendant',
            'midheaven',
            'aspect',
          ]),
        })
        .strict(),
      annotations,
    },
    ({ sampleId, topic }) =>
      result('@openfate/astrology-engine', () =>
        selectChapter(readWesternSample(sampleId), topic, 'astrology-engine'),
      ),
  );

  server.registerTool(
    'calculate_ziwei_chart',
    {
      title: 'Calculate a Zi Wei Dou Shu natal chart',
      description:
        'Return twelve natal palaces, stars, birth-year transformations with JSON Pointers, decade ages and the effective birth clock. Uses the public Zhongzhou placement profile.',
      inputSchema: ziwei,
      annotations,
    },
    (input) => result('@openfate/ziwei-engine', () => calculateZiweiChart(input)),
  );

  server.registerTool(
    'inspect_ziwei_palace',
    {
      title: 'Inspect a Zi Wei palace and its three sides',
      description:
        'Read a natal palace with its trines, opposite palace and transformations. Omit palaceIndex for the Life Palace. References resolve from the full chart returned by calculate_ziwei_chart.',
      inputSchema: ziwei.extend({ palaceIndex: z.number().int().min(0).max(11).optional() }),
      annotations,
    },
    ({ palaceIndex, ...input }) =>
      result('@openfate/ziwei-engine', async () => {
        const chart = await calculateZiweiChart(input);
        return {
          profile: chart.profile,
          input: chart.input,
          timing: chart.timing,
          ...inspectZiweiPalace(chart, palaceIndex ?? chart.lifePalaceIndex),
        };
      }),
  );

  server.registerTool(
    'calculate_western_natal_chart',
    {
      title: 'Calculate a Western natal chart',
      description:
        'Return tropical geocentric positions for ten bodies, motion and five major aspect types. Provide both coordinates for angles and houses, or omit both for a location-free chart.',
      inputSchema: western,
      annotations,
    },
    (input) => result('@openfate/astrology-engine', () => calculateWesternChart(input)),
  );

  server.registerTool(
    'compare_western_houses',
    {
      title: 'Compare Whole Sign and Equal houses',
      description:
        'Hold the instant and location fixed. Return both sets of house cusps and the two house numbers for each body.',
      inputSchema: z.object({ datetime, latitude, longitude }).strict(),
      annotations,
    },
    (input) => result('@openfate/astrology-engine', () => compareWesternHouses(input)),
  );
}
