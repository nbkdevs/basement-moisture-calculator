#!/usr/bin/env node
import { calculateBasementMoisture } from "../src/index.js";
const args = process.argv.slice(2);
const get = (f, d) => { const i = args.indexOf(f); return i !== -1 && args[i + 1] ? args[i + 1] : d; };
console.log(JSON.stringify(calculateBasementMoisture({
  areaSqFt: Number(get("--area", "900")),
  ceilingHeightFt: Number(get("--height", "7.5")),
  tempF: Number(get("--temp", "65")),
  currentRh: Number(get("--rh", "74")),
  targetRh: Number(get("--target", "48")),
  condition: get("--condition", "very_damp")
}), null, 2));
