import math

DAMPNESS = {"moderate": 1.0, "very_damp": 1.3, "wet": 1.65, "standing": 2.0}

def calculate_basement_moisture(area_sq_ft: float, ceiling_height_ft: float = 7.5, temp_f: float = 66.0, current_rh: float = 72.0, target_rh: float = 48.0, condition: str = "very_damp") -> dict:
    if area_sq_ft <= 0 or ceiling_height_ft <= 0:
        raise ValueError("area_sq_ft and ceiling_height_ft must be positive")
    if condition not in DAMPNESS:
        raise ValueError("Unsupported condition: " + condition)
    temp_c = (temp_f - 32.0) * 5.0 / 9.0
    sat_hpa = 6.112 * math.exp((17.67 * temp_c) / (temp_c + 243.5))
    act_hpa = sat_hpa * (current_rh / 100.0)
    dew_c = (243.5 * math.log(act_hpa / 6.112)) / (17.67 - math.log(act_hpa / 6.112))
    dew_f = round(dew_c * 9.0 / 5.0 + 32.0, 1)
    gpp = round(0.62198 * (act_hpa / (1013.25 - act_hpa)) * 7000.0, 1)
    rh_excess = max(0.0, current_rh - target_rh)
    base_pints = (area_sq_ft / 500.0) * 14.0 * DAMPNESS[condition] + rh_excess * 0.45
    pints = max(20, math.ceil(base_pints / 5.0) * 5)
    return {
        "area_sq_ft": area_sq_ft, "volume_cu_ft": round(area_sq_ft * ceiling_height_ft),
        "dew_point_f": dew_f, "grains_per_pound": gpp,
        "recommended_pints_per_day": pints,
        "condensation_risk": "High" if (temp_f - dew_f) <= 6 else "Moderate to Low",
        "disclaimer": "Planning estimate only; not a substitute for an on-site professional inspection."
    }
