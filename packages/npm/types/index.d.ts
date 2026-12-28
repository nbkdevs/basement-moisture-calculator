export type DampnessCondition = "moderate" | "very_damp" | "wet" | "standing";

export interface BasementMoistureInput {
  areaSqFt: number;
  ceilingHeightFt?: number;
  tempF?: number;
  currentRh?: number;
  targetRh?: number;
  condition?: DampnessCondition;
  crawlspaceVented?: boolean;
}

export interface BasementMoistureResult {
  areaSqFt: number;
  volumeCuFt: number;
  tempF: number;
  currentRh: number;
  targetRh: number;
  condition: DampnessCondition;
  conditionLabel: string;
  dewPointF: number;
  grainsPerPoundCurrent: number;
  grainsPerPoundTarget: number;
  condensationRisk: "Low" | "Moderate" | "High";
  recommendedPintsPerDay: number;
  recommendedUnitTier: string;
  estimatedDailyKwh: number;
  guidance: string[];
  disclaimer: string;
}

export function calculateBasementMoisture(input: BasementMoistureInput): BasementMoistureResult;
