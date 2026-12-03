'use strict';

function readingFacts(chart) {
  if (chart?.profile !== 'openfate-ziwei-natal/1' || chart.palaces?.length !== 12)
    throw new RangeError('Use a public Zi Wei natal chart.');
  return {
    lunar: chart.lunar,
    life: chart.lifePalaceIndex,
    body: chart.bodyPalaceIndex,
    bureau: chart.fiveElementsClass,
    palaces: chart.palaces.map((p) => ({
      name: p.name,
      branch: p.branch,
      stars: p.majorStars.map((s) => s.name),
      changes: chart.transformations
        .filter((s) => s.palaceIndex === p.index)
        .map((s) => s.star + '化' + s.type),
      ages: p.decadeAges,
      opposite: p.opposite,
      trines: p.trines,
    })),
  };
}

module.exports = { readingFacts };
