#!/usr/bin/env node
/**
 * skylily-retry v1.0.0
 * Retry wrapper for commands
 */

import { spawnSync } from 'child_process';

const c = { reset: '\x1b[0m', bright: '\x1b[1m', dim: '\x1b[2m', red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', cyan: '\x1b[36m', magenta: '\x1b[35m' };

function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

async function retry(cmd: string, maxAttempts: number, delayMs: number): Promise<void> {
  console.log(`\n${c.bright}${c.magenta}🔄 sky-retry${c.reset}`);
  console.log(`${c.dim}Command: ${cmd}${c.reset}`);
  console.log(`${c.dim}Max attempts: ${maxAttempts}, Delay: ${delayMs}ms${c.reset}\n`);
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    console.log(`${c.cyan}Attempt ${attempt}/${maxAttempts}${c.reset}`);
    
    const result = spawnSync('sh', ['-c', cmd], { stdio: 'inherit' });
    
    if (result.status === 0) {
      console.log(`\n${c.green}✓ Success on attempt ${attempt}${c.reset}\n`);
      process.exit(0);
    }
    
    if (attempt < maxAttempts) {
      console.log(`${c.yellow}Failed, retrying in ${delayMs}ms...${c.reset}\n`);
      await sleep(delayMs);
      delayMs *= 2; // Exponential backoff
    }
  }
  
  console.log(`\n${c.red}✗ All ${maxAttempts} attempts failed${c.reset}\n`);
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-V')) { console.log('sky-retry v1.0.0'); process.exit(0); }
if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  console.log(`\n${c.magenta}🔄 sky-retry${c.reset}\n\nUsage:\n  sky-retry <cmd> [--attempts N] [--delay MS]\n\nDefaults: 3 attempts, 1000ms delay (exponential backoff)\n\nExample:\n  sky-retry "curl https://api.example.com" --attempts 5\n`);
  process.exit(0);
}

const attIdx = args.indexOf('--attempts');
const delIdx = args.indexOf('--delay');
const attempts = attIdx >= 0 ? parseInt(args[attIdx + 1]) : 3;
const delay = delIdx >= 0 ? parseInt(args[delIdx + 1]) : 1000;
const cmd = args.filter(a => !a.startsWith('-') && a !== args[attIdx + 1] && a !== args[delIdx + 1]).join(' ');

retry(cmd, attempts, delay);
