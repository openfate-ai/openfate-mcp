'use strict';

const { Worker } = require('node:worker_threads');
const path = require('node:path');

async function calculateZiweiCharts(inputs) {
  if (!Array.isArray(inputs) || inputs.length < 1 || inputs.length > 128) {
    throw new RangeError('Supply 1 to 128 birth inputs per batch.');
  }
  return new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, 'worker.cjs'), { workerData: inputs });
    worker.once('error', reject);
    const onEarlyExit = (code) =>
      reject(new Error('Ziwei worker exited before returning charts (code ' + code + ').'));
    worker.once('exit', onEarlyExit);
    worker.once('message', (result) => {
      worker.off('exit', onEarlyExit);
      if (result.error) {
        const ErrorType = result.error.type === 'RangeError' ? RangeError : Error;
        reject(new ErrorType(result.error.message));
      } else {
        resolve(result.charts);
      }
    });
  });
}

async function calculateZiweiChart(input) {
  const [chart] = await calculateZiweiCharts([input]);
  return chart;
}

function inspectZiweiPalace(chart, index) {
  if (!Number.isInteger(index) || index < 0 || index > 11)
    throw new RangeError('palaceIndex must be an integer from 0 to 11.');
  if (chart?.profile !== 'openfate-ziwei-natal/1' || chart.palaces?.length !== 12)
    throw new TypeError('Supply a natal chart from this SDK.');
  const palace = chart.palaces[index];
  const reference = (i) => ({
    index: i,
    name: chart.palaces[i].name,
    branch: chart.palaces[i].branch,
    ref: '/palaces/' + i,
  });
  return {
    palace,
    ref: '/palaces/' + index,
    trines: palace.trines.map(reference),
    opposite: reference(palace.opposite),
    transformations: chart.transformations.filter((item) => item.palaceIndex === index),
  };
}

exports.calculateZiweiChart = calculateZiweiChart;
exports.calculateZiweiCharts = calculateZiweiCharts;
exports.inspectZiweiPalace = inspectZiweiPalace;
const { readZiweiChart } = require('./readings.cjs');
const { sampleForId } = require('./edition.cjs');
const { listZiweiPatterns, detectZiweiPatterns, explainZiweiPattern } = require('./patterns.cjs');
exports.listZiweiPatterns = listZiweiPatterns;
exports.detectZiweiPatterns = detectZiweiPatterns;
exports.explainZiweiPattern = explainZiweiPattern;
exports.readZiweiChart = readZiweiChart;
exports.readZiweiSample = async function readZiweiSample(id) {
  const sample = sampleForId(id);
  return { id:sample.id, ...readZiweiChart(await calculateZiweiChart(sample.input)) };
};
