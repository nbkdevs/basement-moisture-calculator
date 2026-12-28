import test from "node:test";
import assert from "node:assert/strict";
import { calculateBasementMoisture } from "../src/index.js";

test("computes dew point, GPP, and AHAM capacity for damp Towson basement", () => {
  const r = calculateBasementMoisture({ areaSqFt: 1000, tempF: 66, currentRh: 75, targetRh: 48, condition: "very_damp" });
  assert.equal(r.volumeCuFt, 7500);
  assert.ok(r.dewPointF > 56 && r.dewPointF < 60);
  assert.ok(r.grainsPerPound > 60 && r.grainsPerPound < 85);
  assert.ok(r.recommendedPintsPerDay >= 45);
});

test("rejects invalid area", () => {
  assert.throws(() => calculateBasementMoisture({ areaSqFt: 0 }));
});
