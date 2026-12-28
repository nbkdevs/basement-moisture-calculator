"""Basement Moisture & Dehumidifier Calculator.

Computes Magnus-Tetens dew point, psychrometric humidity ratio (grains per pound),
condensation risk, and AHAM-style dehumidifier sizing in pints per day.
"""
from __future__ import annotations

import math
from dataclasses import asdict, dataclass
from typing import Dict, List

DAMPNESS_FACTORS: Dict[str, Dict[str, object]] = {
    "moderate": {"base": 22.0, "label": "Moderately damp (musty odor in humid weather)"},
    "very_damp": {"base": 28.0, "label": "Very damp (condensation on pipes or walls)"},
    "wet": {"base": 35.0, "label": "Wet (visible wall seepage or wet floor edges)"},
    "standing": {"base": 45.0, "label": "Active seepage / post-flood drying"},
}

DISCLAIMER = (
    "Informational estimate only based on psychrometric formulas and AHAM-style sizing rules. "
    "Not a substitute for an on-site professional inspection."
)


@dataclass(frozen=True)
class BasementMoistureResult:
    area_sq_ft: float
    volume_cu_ft: float
    temp_f: float
    current_rh: float
    target_rh: float
    condition: str
    condition_label: str
    dew_point_f: float
    grains_per_pound_current: float
    grains_per_pound_target: float
    condensation_risk: str
    recommended_pints_per_day: int
    recommended_unit_tier: str
    estimated_daily_kwh: float
    guidance: List[str]
    disclaimer: str

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


def _dew_point_f(temp_f: float, rh: float) -> float:
    tc = (temp_f - 32.0) * 5.0 / 9.0
    alpha = (17.27 * tc) / (237.7 + tc) + math.log(rh / 100.0)
    dew_c = (237.7 * alpha) / (17.27 - alpha)
    return round(dew_c * 9.0 / 5.0 + 32.0, 1)


def _gpp(temp_f: float, rh: float) -> float:
    tc = (temp_f - 32.0) * 5.0 / 9.0
    es = 0.61078 * math.exp((17.27 * tc) / (tc + 237.3))
    ea = es * (rh / 100.0)
    w = 0.62198 * (ea / max(0.1, 101.325 - ea))
    return round(w * 7000.0, 1)


def calculate_basement_moisture(
    area_sq_ft: float,
    ceiling_height_ft: float = 7.5,
    temp_f: float = 66.0,
    current_rh: float = 72.0,
    target_rh: float = 48.0,
    condition: str = "very_damp",
    crawlspace_vented: bool = False,
) -> BasementMoistureResult:
    if not (math.isfinite(area_sq_ft) and 0 < area_sq_ft <= 25000):
        raise ValueError("area_sq_ft must be between 0 (exclusive) and 25,000.")
    if not (math.isfinite(ceiling_height_ft) and 0 < ceiling_height_ft <= 30):
        raise ValueError("ceiling_height_ft must be between 0 (exclusive) and 30.")
    if not (math.isfinite(temp_f) and 35 <= temp_f <= 105):
        raise ValueError("temp_f must be between 35 and 105.")
    if not (math.isfinite(current_rh) and 10 <= current_rh <= 100):
        raise ValueError("current_rh must be between 10 and 100.")
    if not (math.isfinite(target_rh) and 30 <= target_rh <= 65):
        raise ValueError("target_rh must be between 30 and 65.")
    if condition not in DAMPNESS_FACTORS:
        raise ValueError(f"Unsupported condition '{condition}'.")

    prof = DAMPNESS_FACTORS[condition]
    volume = round(area_sq_ft * ceiling_height_ft, 1)
    dew = _dew_point_f(temp_f, current_rh)
    gpp_cur = _gpp(temp_f, current_rh)
    gpp_tgt = _gpp(temp_f, target_rh)

    rh_factor = 1.0 + (current_rh - target_rh) / 60.0 if current_rh > target_rh else 0.8
    raw_ppd = (area_sq_ft / 500.0) * float(prof["base"]) * (ceiling_height_ft / 8.0) * rh_factor * (1.2 if crawlspace_vented else 1.0)
    ppd = max(30, math.ceil(raw_ppd / 5.0) * 5)

    if ppd <= 35:
        tier = "35-pint ENERGY STAR residential dehumidifier"
    elif ppd <= 50:
        tier = "50-pint ENERGY STAR basement dehumidifier (continuous drain)"
    elif ppd <= 70:
        tier = "70-pint heavy-duty basement / crawlspace dehumidifier"
    elif ppd <= 110:
        tier = "Commercial LGR dehumidifier (90-110 PPD AHAM)"
    else:
        tier = f"Multiple commercial LGR dehumidifiers ({math.ceil(ppd / 85)} units)"

    kwh = round((ppd / 50.0) * 0.52 * 12.0, 1)
    spread = temp_f - dew
    risk = "High" if (spread <= 5 or current_rh >= 75) else ("Moderate" if (spread <= 10 or current_rh >= 62) else "Low")

    guidance = [
        f"Maintain basement RH between 45% and 50% (target <= {gpp_tgt} GPP).",
        "Route a continuous drain line or condensate pump so the unit runs uninterrupted.",
    ]
    if risk == "High":
        guidance.append(f"High condensation risk: dew point ({dew}°F) is close to cool masonry/pipe surfaces.")
    if condition in ("wet", "standing"):
        guidance.append("Fix active foundation seepage or sump drainage before relying on dehumidification alone.")

    return BasementMoistureResult(
        area_sq_ft=area_sq_ft,
        volume_cu_ft=volume,
        temp_f=temp_f,
        current_rh=current_rh,
        target_rh=target_rh,
        condition=condition,
        condition_label=str(prof["label"]),
        dew_point_f=dew,
        grains_per_pound_current=gpp_cur,
        grains_per_pound_target=gpp_tgt,
        condensation_risk=risk,
        recommended_pints_per_day=ppd,
        recommended_unit_tier=tier,
        estimated_daily_kwh=kwh,
        guidance=guidance,
        disclaimer=DISCLAIMER,
    )
