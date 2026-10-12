/**
 * verify-thresholds.mjs
 * Verification script importing src/lib/trafficStatus.js directly.
 * Tests canonical threshold boundary cases including raw decimals and null/NaN handling.
 *
 * Run: node verify-thresholds.mjs
 */

import { getTrafficStatus } from './src/lib/trafficStatus.js';

// Test cases: [input, expectedKey, expectedScore]
const cases = [
  [0,         'very-low',  0],
  [14,        'very-low',  14],
  [15,        'very-low',  15],       // upper boundary very-low
  [15.01,     'low',       15],       // raw float > 15 flips to low; rounds display to 15
  [15.5,      'low',       16],       // raw float > 15 flips to low; rounds display to 16
  [16,        'low',       16],
  [28,        'low',       28],
  [29,        'low',       29],       // upper boundary low
  [29.01,     'medium',    29],       // raw float > 29 flips to medium; rounds display to 29
  [29.5,      'medium',    30],       // raw float > 29 flips to medium; rounds display to 30
  [30,        'medium',    30],
  [58,        'medium',    58],
  [59,        'medium',    59],       // upper boundary medium
  [59.01,     'high',      59],       // raw float > 59 flips to high; rounds display to 59
  [60,        'high',      60],
  [78,        'high',      78],
  [79,        'high',      79],       // upper boundary high
  [79.01,     'very-high', 79],       // raw float > 79 flips to very-high; rounds display to 79
  [80,        'very-high', 80],
  [99,        'very-high', 99],
  [100,       'very-high', 100],
  [-5,        'very-low',  0],        // clamped to 0
  [150,       'very-high', 100],      // clamped to 100
  // Non-finite and missing edge cases
  [null,      'unknown',   null],
  [undefined, 'unknown',   null],
  [NaN,       'unknown',   null],
];

let passed = 0;
let failed = 0;

console.log('Testing getTrafficStatus against canonical bands and edge cases:\n');

for (const [input, expectedKey, expectedScore] of cases) {
  const result = getTrafficStatus(input);
  const keyOk = result.key === expectedKey;
  const scoreOk = result.score === expectedScore;

  if (keyOk && scoreOk) {
    passed++;
    console.log(`  ✅  input=${String(input).padStart(9)}  →  key=${result.key.padEnd(9)}  score=${String(result.score).padEnd(4)}  label="${result.label}"`);
  } else {
    failed++;
    console.error(`  ❌  input=${String(input).padStart(9)}  →  got [key=${result.key}, score=${result.score}], expected [key=${expectedKey}, score=${expectedScore}]`);
  }
}

console.log(`\nResults: ${passed} passed, ${failed} failed\n`);

if (failed > 0) {
  process.exit(1);
}
