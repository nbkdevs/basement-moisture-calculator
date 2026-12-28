import json, subprocess, sys, pytest
from basement_moisture_calculator import calculate_basement_moisture

def test_wet_basement_sizing():
    r = calculate_basement_moisture(900, temp_f=66, current_rh=76, condition="wet")
    assert r.condensation_risk == "High"
    assert r.recommended_pints_per_day >= 60
    assert r.grains_per_pound_current > r.grains_per_pound_target

def test_validation():
    with pytest.raises(ValueError): calculate_basement_moisture(0)
    with pytest.raises(ValueError): calculate_basement_moisture(500, current_rh=150)
    with pytest.raises(ValueError): calculate_basement_moisture(500, condition="bad")

def test_cli():
    h = subprocess.run([sys.executable, "-m", "basement_moisture_calculator.cli", "--help"], capture_output=True, text=True, check=True)
    assert "usage:" in h.stdout.lower()
    j = subprocess.run([sys.executable, "-m", "basement_moisture_calculator.cli", "--area", "800", "--json"], capture_output=True, text=True, check=True)
    assert json.loads(j.stdout)["area_sq_ft"] == 800.0
