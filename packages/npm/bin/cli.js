#!/usr/bin/env node
import { calculateBasementMoisture } from "../src/index.js";

const HELP = `basement-moisture-calculator — Calculate basement dew point, GPP, condensation risk, and dehumidifier capacity.

Usage:
  basement-moisture-calculator --area <sqft> [options]

Options:
  --area <sqft>       Basement area in sq ft (required, > 0)
  --ceiling <ft>      Ceiling height in ft (default: 7.5)
  --temp <F>          Basement temperature in °F (default: 66)
  --rh <percent>      Current relative humidity % (default: 72)
  --target-rh <pct>   Target relative humidity % (default: 48)
  --condition <type>  moderate | very_damp | wet | standing (default: very_damp)
  --vented            Basement/crawlspace has open outdoor vents
  --json              Output JSON
  -h, --help          Show this help message
`;

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
  console.log(HELP);
  process.exit(0);
}
const get = (f, d) => { const i = args.indexOf(f); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };

try {
  const res = calculateBasementMoisture({
    areaSqFt: Number(get("--area")),
    ceilingHeightFt: Number(get("--ceiling", "7.5")),
    tempF: Number(get("--temp", "66")),
    currentRh: Number(get("--rh", "72")),
    targetRh: Number(get("--target-rh", "48")),
    condition: get("--condition", "very_damp"),
    crawlspaceVented: args.includes("--vented")
  });
  if (args.includes("--json")) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`Basement Moisture & Dehumidifier Plan (${res.areaSqFt} sq ft, ${res.volumeCuFt} cu ft)`);
    console.log(`  Dew Point / GPP : ${res.dewPointF}°F | ${res.grainsPerPoundCurrent} GPP (target ${res.grainsPerPoundTarget} GPP)`);
    console.log(`  Condensation    : ${res.condensationRisk} risk`);
    console.log(`  Recommended     : ${res.recommendedPintsPerDay} PPD — ${res.recommendedUnitTier}`);
    console.log(`  Est. Energy Use : ~${res.estimatedDailyKwh} kWh/day`);
    console.log(`\n${res.disclaimer}`);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
