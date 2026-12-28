import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { calculateBasementMoisture } from "../src/index.js";

const cli = fileURLToPath(new URL("../bin/cli.js", import.meta.url));

test("calculates dew point, GPP, and dehumidifier PPD for damp basement", () => {
  const r = calculateBasementMoisture({ areaSqFt: 900, tempF: 66, currentRh: 76, targetRh: 48, condition: "wet" });
  assert.equal(r.areaSqFt, 900);
  assert.ok(r.dewPointF > 57 && r.dewPointF < 60);
  assert.ok(r.grainsPerPoundCurrent > r.grainsPerPoundTarget);
  assert.equal(r.condensationRisk, "High");
  assert.ok(r.recommendedPintsPerDay >= 60);
});

test("validates invalid arguments", () => {
  assert.throws(() => calculateBasementMoisture({ areaSqFt: 0 }), RangeError);
  assert.throws(() => calculateBasementMoisture({ areaSqFt: 500, currentRh: 120 }), RangeError);
  assert.throws(() => calculateBasementMoisture({ areaSqFt: 500, condition: "flooded" }), RangeError);
});

test("CLI --help and --json work", () => {
  assert.match(execFileSync(process.execPath, [cli, "--help"], { encoding: "utf8" }), /Usage:/);
  const out = JSON.parse(execFileSync(process.execPath, [cli, "--area", "800", "--rh", "74", "--json"], { encoding: "utf8" }));
  assert.equal(out.areaSqFt, 800);
});
