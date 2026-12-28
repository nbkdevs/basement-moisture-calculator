from __future__ import annotations

import argparse
import json
import sys
from typing import Optional, Sequence

from .calc import DAMPNESS_FACTORS, calculate_basement_moisture


def main(argv: Optional[Sequence[str]] = None) -> int:
    p = argparse.ArgumentParser(
        prog="basement-moisture-calculator",
        description="Calculate basement dew point, GPP, condensation risk, and dehumidifier PPD.",
    )
    p.add_argument("--area", type=float, required=True, help="Basement area in sq ft (> 0)")
    p.add_argument("--ceiling", type=float, default=7.5, help="Ceiling height in ft (default: 7.5)")
    p.add_argument("--temp", type=float, default=66.0, help="Basement temp in °F (default: 66)")
    p.add_argument("--rh", type=float, default=72.0, help="Current relative humidity %% (default: 72)")
    p.add_argument("--target-rh", type=float, default=48.0, help="Target relative humidity %% (default: 48)")
    p.add_argument("--condition", choices=list(DAMPNESS_FACTORS.keys()), default="very_damp", help="Dampness tier")
    p.add_argument("--vented", action="store_true", help="Open outdoor foundation vents")
    p.add_argument("--json", action="store_true", dest="as_json", help="Output JSON")
    args = p.parse_args(argv)
    try:
        res = calculate_basement_moisture(
            area_sq_ft=args.area,
            ceiling_height_ft=args.ceiling,
            temp_f=args.temp,
            current_rh=args.rh,
            target_rh=args.target_rh,
            condition=args.condition,
            crawlspace_vented=args.vented,
        )
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2
    if args.as_json:
        print(json.dumps(res.to_dict(), indent=2))
    else:
        print(f"Basement Moisture Plan ({res.area_sq_ft} sq ft, {res.volume_cu_ft} cu ft)")
        print(f"  Dew Point / GPP : {res.dew_point_f}°F | {res.grains_per_pound_current} GPP (target {res.grains_per_pound_target})")
        print(f"  Condensation    : {res.condensation_risk} risk")
        print(f"  Recommended     : {res.recommended_pints_per_day} PPD — {res.recommended_unit_tier}")
        print(f"  Est. Energy Use : ~{res.estimated_daily_kwh} kWh/day")
        print(f"\n{res.disclaimer}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
