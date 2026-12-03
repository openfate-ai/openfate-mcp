'use strict';

const { parentPort, workerData } = require('node:worker_threads');
const { natal } = require('./chart.cjs');
try {
  parentPort.postMessage({ charts: workerData.map(natal) });
} catch (error) {
  parentPort.postMessage({ error: { type: error.name, message: error.message } });
}
