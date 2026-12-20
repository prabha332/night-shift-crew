const fs = require('fs');
const path = require('path');
const { Agent } = require('@future-agi/omega-core');

function log(agent, message) {
  const timestamp = new Date().toISOString();
  const logFile = path.join(__dirname, '../runs', `${agent}-log.txt`);
  fs.appendFileSync(logFile, `${timestamp}: ${message}\n`);
}

function saveState(agent, state) {
  const stateFile = path.join(__dirname, '../runs', `${agent}-state.json`);
  fs.writeFileSync(stateFile, JSON.stringify(state));
}

function loadState(agent) {
  const stateFile = path.join(__dirname, '../runs', `${agent}-state.json`);
  if (fs.existsSync(stateFile)) {
    return JSON.parse(fs.readFileSync(stateFile));
  }
  return {};
}

const reporter = new Agent('Reporter');

setInterval(() => {
  log('Reporter', 'Cycle started');
  let state = loadState('Reporter');
  state.lastRun = new Date().toISOString();
  saveState('Reporter', state);
  log('Reporter', 'Cycle completed');
}, 15 * 60 * 1000);

console.log('Reporter agent running...');
