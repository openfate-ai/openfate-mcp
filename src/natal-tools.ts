import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { calculateZiweiChart, inspectZiweiPalace } from '@openfate/ziwei-engine';
import { calculateWesternChart, compareWesternHouses } from '@openfate/astrology-engine';
import { z } from 'zod';

const datetime = z
  .string()
  .max(25)
  .describe(
    'Gregorian birth time in 1901–2099 with a known UTC offset or Z, e.g. 2024-04-09T02:00:00+08:00.',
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
    orb: z.number().min(0).max(12).optional().describe('Uniform major-aspect orb in degrees. Defaults to 6.'),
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
    return { content: [{ type: 'text' as const, text: JSON.stringify(output) }], structuredContent: output };
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return { isError: true, content: [{ type: 'text' as const, text: error.message }] };
  }
}

export function registerNatalTools(server: McpServer) {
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
