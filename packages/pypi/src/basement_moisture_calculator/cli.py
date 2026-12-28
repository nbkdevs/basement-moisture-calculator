import argparse, json
from .calc import calculate_basement_moisture

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--area", type=float, default=900.0)
    p.add_argument("--temp", type=float, default=66.0)
    p.add_argument("--rh", type=float, default=74.0)
    p.add_argument("--condition", default="very_damp", choices=["moderate", "very_damp", "wet", "standing"])
    a = p.parse_args()
    print(json.dumps(calculate_basement_moisture(a.area, temp_f=a.temp, current_rh=a.rh, condition=a.condition), indent=2))

if __name__ == "__main__":
    main()
