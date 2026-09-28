/**
 * verify-thresholds.mjs
 * Quick Node.js script to verify trafficStatus.js boundary scores.
 * Run: node verify-thresholds.mjs
 * No test dependencies — just plain Node assertions.
 */

// Inline the band logic (same as trafficStatus.js) so we can run without Vite
const BANDS = [
  { maxScore: 15,       key: 'very-low',  label: 'Very Low'  },
  { maxScore: 29,       key: 'low',       label: 'Low'       },
  { maxScore: 59,       key: 'medium',    label: 'Medium'    },
  { maxScore: 79,       key: 'high',      label: 'High'      },
  { maxScore: Infinity, key: 'very-high', label: 'Very High' },
];

function getLabel(rawScore) {
  const score = Math.max(0, Math.min(100, Math.round(rawScore ?? 0)));
  const band = BANDS.find((b) => score <= b.maxScore) ?? BANDS[BANDS.length - 1];
  return { score, key: band.key, label: band.label };
}

// Expected: [score, expectedKey]
const cases = [
  [0,   'very-low'],
  [14,  'very-low'],
  [15,  'very-low'],   // upper boundary very-low
  [16,  'low'],        // lower boundary low
  [28,  'low'],
  [29,  'low'],        // upper boundary low
  [30,  'medium'],     // lower boundary medium
  [58,  'medium'],
  [59,  'medium'],     // upper boundary medium
  [60,  'high'],       // lower boundary high
  [78,  'high'],
  [79,  'high'],       // upper boundary high
  [80,  'very-high'],  // lower boundary very-high
  [99,  'very-high'],
  [100, 'very-high'],
  // Edge cases
  [-5,  'very-low'],   // clamped to 0
  [150, 'very-high'],  // clamped to 100
];

let passed = 0;
let failed = 0;

for (const [input, expected] of cases) {
  const result = getLabel(input);
  const ok = result.key === expected;
  if (ok) {
    passed++;
    console.log(`  ✅  score=${String(input).padStart(4)}  →  ${result.label} (${result.key})`);
  } else {
    failed++;
    console.error(`  ❌  score=${String(input).padStart(4)}  →  got ${result.key}, expected ${expected}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
