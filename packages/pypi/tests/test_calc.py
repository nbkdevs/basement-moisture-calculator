import unittest
from basement_moisture_calculator import calculate_basement_moisture

class TestBasementMoisture(unittest.TestCase):
    def test_damp_basement(self):
        r = calculate_basement_moisture(1000, temp_f=66, current_rh=75, condition="very_damp")
        self.assertGreaterEqual(r["recommended_pints_per_day"], 45)
        self.assertGreater(r["grains_per_pound"], 60)

    def test_invalid(self):
        with self.assertRaises(ValueError):
            calculate_basement_moisture(0)

if __name__ == "__main__":
    unittest.main()
