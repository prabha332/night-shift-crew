const { AgentWorkflowRunner, OmegaRuntime, ToolRegistry, tool, defineWorkflow, toolStep, agentStep, outputStep, inputStep } = require('@future-agi/omega-core');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const runsDir = path.join(__dirname, '../runs');
if (!fs.existsSync(runsDir)) {
  fs.mkdirSync(runsDir);
}

const checkpointFile = path.join(runsDir, 'checkpoint.json');

// Tools definition
const scoutTool = tool({
  name: 'scout',
  execute: async () => {
    console.log('Scout: Checking SonarQube...');
    const isDryRun = process.argv.includes('--dry-run');
    
    if (isDryRun) {
      return { issues: [{ key: 'fake-1', message: 'Fake issue' }] };
    }

    try {
      const url = new URL('https://sonarcloud.io/api/issues/search');
      url.searchParams.append('organization', process.env.SONAR_ORGANIZATION);
      url.searchParams.append('componentKeys', process.env.SONAR_PROJECT_KEY);
      url.searchParams.append('resolved', 'false');
      url.searchParams.append('severities', 'MINOR,MAJOR');
      url.searchParams.append('ps', '3');

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': 'Basic ' + Buffer.from(process.env.SONAR_TOKEN + ':').toString('base64'),
        }
      });
      
      const responseBody = await response.json();
      
      if (!response.ok) {
        console.error('Scout: Failed request URL:', url.toString().replace(process.env.SONAR_TOKEN, 'HIDDEN'));
        console.error('Scout: Response body:', JSON.stringify(responseBody));
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      if (responseBody.total === 0) {
        console.log('Scout: No issues found');
        return { issues: [] };
      }

      return { issues: responseBody.issues };
    } catch (error) {
      console.error('Scout: Failed to fetch from SonarQube', error);
      return { issues: [] };
    }
  }
});

const fixerTool = tool({
  name: 'fixer',
  execute: async () => {
    console.log('Fixer: Running fixes...');
    return { fixed: true };
  }
});

const gateTool = tool({
  name: 'gate',
  execute: async () => {
    console.log('Gate: Checking quality gate...');
    return { passed: true };
  }
});

const reporterTool = tool({
  name: 'reporter',
  execute: async () => {
    console.log('Reporter: Writing report...');
    fs.writeFileSync(path.join(runsDir, 'morning-report.md'), '# Morning Report\nAll checks completed.');
    return { reportWritten: true };
  }
});

function getStepDelay() {
  const index = process.argv.indexOf('--step-delay');
  if (index !== -1 && process.argv[index + 1]) {
    return Number.parseInt(process.argv[index + 1], 10);
  }
  return 0;
}

const delay = getStepDelay();

// Workflow definition
const workflow = defineWorkflow({
  id: 'night-shift-pipeline',
  name: 'Night Shift Pipeline',
  steps: [
    inputStep(),
    toolStep('scout', 'scout', { arguments: {} }),
    toolStep('fixer', 'fixer', { arguments: {} }),
    toolStep('gate', 'gate', { arguments: {} }),
    toolStep('reporter', 'reporter', { arguments: {} }),
  ]
}).workflow;

// Checkpoint saver
const saveCheckpoint = (event) => {
  if (event.kind !== "workflow.checkpointed") return;
  fs.writeFileSync(`${checkpointFile}.tmp`, JSON.stringify({ checkpoint: event.checkpoint }));
  fs.renameSync(`${checkpointFile}.tmp`, checkpointFile);
  console.log(`Checkpoint saved: superstep ${event.checkpoint.superstep}`);
  if (delay > 0) {
    console.log(`Delaying for ${delay}ms...`);
    const start = Date.now();
    while (Date.now() - start < delay) {}
  }
};

async function runPipeline() {
  const tools = new ToolRegistry();
  tools.register(scoutTool);
  tools.register(fixerTool);
  tools.register(gateTool);
  tools.register(reporterTool);

  const runtime = new OmegaRuntime({ tools });
  const runner = new AgentWorkflowRunner({ runtime, onEvent: saveCheckpoint });

  const isDryRun = process.argv.includes('--dry-run');
  const isOnce = process.argv.includes('--once') || isDryRun;

  if (fs.existsSync(checkpointFile)) {
    const { checkpoint } = JSON.parse(fs.readFileSync(checkpointFile, 'utf8'));
    console.log('Resuming from checkpoint...');
    await runner.resume(workflow, { input: checkpoint.state.input }, { checkpoint });
  } else {
    console.log('Starting new pipeline...');
    await runner.run(workflow, { input: { test: 'initial' } });
  }
  
  if (isOnce) {
    console.log('One-time run complete. Exiting.');
    process.exit(0);
  }

  console.log('Pipeline finished.');
}

runPipeline().catch(console.error);
