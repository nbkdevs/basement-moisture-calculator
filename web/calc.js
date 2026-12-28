/**
 * Basement Moisture & Dehumidifier Calculator
 * Uses Magnus-Tetens dew point, psychrometric humidity ratio (grains per pound at sea level),
 * and AHAM-style residential dehumidifier capacity sizing by basement area and dampness class.
 * Informational estimate only — not a substitute for an on-site professional inspection.
 */

const DAMPNESS_FACTORS = Object.freeze({
  moderate: { multiplier: 1.0, basePpdPer500SqFt: 22, label: "Moderately damp (musty odor in humid weather)" },
  very_damp: { multiplier: 1.25, basePpdPer500SqFt: 28, label: "Very damp (condensation on pipes or walls)" },
  wet: { multiplier: 1.55, basePpdPer500SqFt: 35, label: "Wet (visible wall seepage or wet floor edges)" },
  standing: { multiplier: 1.9, basePpdPer500SqFt: 45, label: "Active seepage / post-flood drying" }
});

const DISCLAIMER = "Informational estimate only based on psychrometric formulas and AHAM-style sizing rules. Not a substitute for an on-site professional inspection.";

function calcDewPointF(tempF, rh) {
  const tc = (tempF - 32) * (5 / 9);
  const alpha = (17.27 * tc) / (237.7 + tc) + Math.log(rh / 100);
  const dewC = (237.7 * alpha) / (17.27 - alpha);
  return Number(((dewC * 9) / 5 + 32).toFixed(1));
}

function calcGpp(tempF, rh) {
  const tc = (tempF - 32) * (5 / 9);
  // Saturation vapor pressure in kPa (Tetens)
  const es = 0.61078 * Math.exp((17.27 * tc) / (tc + 237.3));
  const ea = es * (rh / 100);
  const pAtm = 101.325;
  const w = 0.62198 * (ea / Math.max(0.1, pAtm - ea)); // kg/kg = lb/lb
  return Number((w * 7000).toFixed(1));
}

function calculateBasementMoisture(input) {
  if (!input || typeof input !== "object") throw new TypeError("input must be an object.");
  const {
    areaSqFt,
    ceilingHeightFt = 7.5,
    tempF = 66,
    currentRh = 72,
    targetRh = 48,
    condition = "very_damp",
    crawlspaceVented = false
  } = input;

  if (typeof areaSqFt !== "number" || !Number.isFinite(areaSqFt) || areaSqFt <= 0 || areaSqFt > 25000) {
    throw new RangeError("areaSqFt must be a positive number <= 25,000.");
  }
  if (typeof ceilingHeightFt !== "number" || !Number.isFinite(ceilingHeightFt) || ceilingHeightFt <= 0 || ceilingHeightFt > 30) {
    throw new RangeError("ceilingHeightFt must be between 0 (exclusive) and 30.");
  }
  if (typeof tempF !== "number" || !Number.isFinite(tempF) || tempF < 35 || tempF > 105) {
    throw new RangeError("tempF must be between 35 and 105.");
  }
  if (typeof currentRh !== "number" || !Number.isFinite(currentRh) || currentRh < 10 || currentRh > 100) {
    throw new RangeError("currentRh must be between 10 and 100.");
  }
  if (typeof targetRh !== "number" || !Number.isFinite(targetRh) || targetRh < 30 || targetRh > 65) {
    throw new RangeError("targetRh must be between 30 and 65.");
  }
  const prof = DAMPNESS_FACTORS[condition];
  if (!prof) throw new RangeError(`Unsupported condition "${condition}". Use: ${Object.keys(DAMPNESS_FACTORS).join(", ")}.`);

  const volumeCuFt = Number((areaSqFt * ceilingHeightFt).toFixed(1));
  const dewPointF = calcDewPointF(tempF, currentRh);
  const gppCur = calcGpp(tempF, currentRh);
  const gppTgt = calcGpp(tempF, targetRh);

  const heightFactor = ceilingHeightFt / 8.0;
  const rhDeltaFactor = currentRh > targetRh ? 1 + (currentRh - targetRh) / 60 : 0.8;
  const ventFactor = crawlspaceVented ? 1.2 : 1.0;
  const rawPpd = (areaSqFt / 500) * prof.basePpdPer500SqFt * heightFactor * rhDeltaFactor * ventFactor;
  const recommendedPintsPerDay = Math.max(30, Math.ceil(rawPpd / 5) * 5);

  const recommendedUnitTier = recommendedPintsPerDay <= 35
    ? "35-pint ENERGY STAR residential dehumidifier"
    : recommendedPintsPerDay <= 50
      ? "50-pint ENERGY STAR basement dehumidifier (continuous drain)"
      : recommendedPintsPerDay <= 70
        ? "70-pint heavy-duty basement / crawlspace dehumidifier"
        : recommendedPintsPerDay <= 110
          ? "Commercial LGR dehumidifier (90–110 PPD AHAM)"
          : `Multiple commercial LGR dehumidifiers (${Math.ceil(recommendedPintsPerDay / 85)} units)`;

  // ~0.55 kW average draw for 50-pint class, scaled proportionally, ~12h/day duty cycle
  const estimatedDailyKwh = Number(((recommendedPintsPerDay / 50) * 0.52 * 12).toFixed(1));
  const spread = tempF - dewPointF;
  const condensationRisk = spread <= 5 || currentRh >= 75 ? "High" : spread <= 10 || currentRh >= 62 ? "Moderate" : "Low";

  const guidance = [
    `Maintain basement relative humidity between 45% and 50% (target GPP <= ${gppTgt}).`,
    "Use a continuous gravity drain or condensate pump hose so the unit never shuts off when full."
  ];
  if (condensationRisk === "High") {
    guidance.push(`High condensation risk: dew point (${dewPointF}°F) is close to cool foundation wall/pipe temperatures.`);
  }
  if (condition === "wet" || condition === "standing") {
    guidance.push("Address active wall seepage, grading, or sump drainage before relying on dehumidification alone.");
  }
  if (crawlspaceVented) {
    guidance.push("Open foundation vents admit humid outdoor air in summer; consider sealing vents when dehumidifying.");
  }

  return {
    areaSqFt,
    volumeCuFt,
    tempF,
    currentRh,
    targetRh,
    condition,
    conditionLabel: prof.label,
    dewPointF,
    grainsPerPoundCurrent: gppCur,
    grainsPerPoundTarget: gppTgt,
    condensationRisk,
    recommendedPintsPerDay,
    recommendedUnitTier,
    estimatedDailyKwh,
    guidance,
    disclaimer: DISCLAIMER
  };
}

globalThis.ToolA = { DAMPNESS_FACTORS, calculateBasementMoisture };
