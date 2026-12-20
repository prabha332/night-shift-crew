const fs = require('fs');
const path = require('path');
const { Agent } = require('@future-agi/omega-core');

// Simple crash-safe log
function log(agent, message) {
  const timestamp = new Date().toISOString();
  const logFile = path.join(__dirname, '../runs', `${agent}-log.txt`);
  fs.appendFileSync(logFile, `${timestamp}: ${message}\n`);
}

// Simple state management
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

const scout = new Agent('Scout');

setInterval(() => {
  log('Scout', 'Cycle started');
  let state = loadState('Scout');
  state.lastRun = new Date().toISOString();
  saveState('Scout', state);
  log('Scout', 'Cycle completed');
}, 15 * 60 * 1000); // 15 minutes

console.log('Scout agent running...');
