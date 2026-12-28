const DAMPNESS_FACTORS = {
  moderate: { multiplier: 1.0, label: "Moderately damp (musty odor in humid weather)" },
  very_damp: { multiplier: 1.3, label: "Very damp (condensation on pipes or walls)" },
  wet: { multiplier: 1.65, label: "Wet (visible wall seepage or wet floor edges)" },
  standing: { multiplier: 2.0, label: "Active seepage / post-flood drying" }
};

export function calculateBasementMoisture({
  areaSqFt,
  ceilingHeightFt = 7.5,
  tempF = 66,
  currentRh = 72,
  targetRh = 48,
  condition = "very_damp"
}) {
  if (!(areaSqFt > 0) || !(ceilingHeightFt > 0)) {
    throw new Error("areaSqFt and ceilingHeightFt must be positive.");
  }
  if (currentRh < 1 || currentRh > 100 || targetRh < 20 || targetRh > 70) {
    throw new Error("RH values out of supported range.");
  }
  const cond = DAMPNESS_FACTORS[condition];
  if (!cond) {
    throw new Error("Unsupported condition: " + condition);
  }

  const volumeCuFt = Math.round(areaSqFt * ceilingHeightFt);
  const tempC = (tempF - 32) * (5 / 9);
  const satVaporHpa = 6.112 * Math.exp((17.67 * tempC) / (tempC + 243.5));
  const actualVaporHpa = satVaporHpa * (currentRh / 100);
  const dewPointC = (243.5 * Math.log(actualVaporHpa / 6.112)) / (17.67 - Math.log(actualVaporHpa / 6.112));
  const dewPointF = Number((dewPointC * (9 / 5) + 32).toFixed(1));

  // Grains per pound (GPP) at 1013.25 hPa
  const humidityRatio = 0.62198 * (actualVaporHpa / (1013.25 - actualVaporHpa));
  const gpp = Number((humidityRatio * 7000).toFixed(1));

  // Baseline AHAM pints/day scaled by area, RH excess, and dampness tier
  const rhExcess = Math.max(0, currentRh - targetRh);
  const basePints = (areaSqFt / 500) * 14 * cond.multiplier + (rhExcess * 0.45);
  const recommendedPintsPerDay = Math.max(20, Math.ceil(basePints / 5) * 5);
  const unitClass = recommendedPintsPerDay >= 65
    ? "Commercial LGR or dual 50-pint residential units"
    : recommendedPintsPerDay >= 45
      ? "50-pint ENERGY STAR basement dehumidifier (continuous drain)"
      : "30–35 pint residential dehumidifier";

  return {
    areaSqFt,
    volumeCuFt,
    tempF,
    currentRh,
    targetRh,
    dewPointF,
    grainsPerPound: gpp,
    condition: cond.label,
    condensationRisk: (tempF - dewPointF) <= 6 ? "High (cool foundation walls likely sweating)" : "Moderate to Low",
    recommendedPintsPerDay,
    recommendedUnitClass: unitClass,
    disclaimer: "Planning estimate only; not a substitute for an on-site professional inspection."
  };
}
