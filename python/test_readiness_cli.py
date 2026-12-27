# Made by Farbod Yekta.
import unittest
from python.readiness_cli import analyze_expiration, calculate_supplies, inventory_to_csv, inventory_to_ical


class ReadinessCliTests(unittest.TestCase):
    def test_calculate_supplies_earthquake_14d(self):
        out = calculate_supplies({
            "adults": 2,
            "children": 2,
            "infants": 0,
            "seniors": 1,
            "pets": 0,
            "days": 14,
            "hazardId": "earthquake",
            "hasMedicalNeeds": True,
            "appliances": [
                {"name": "CPAP", "watts": 40, "hoursPerDay": 8, "critical": True, "enabled": True},
                {"name": "Radio", "watts": 5, "hoursPerDay": 6, "critical": True, "enabled": True},
            ],
        })
        self.assertEqual(out["totalPeople"], 5)
        self.assertEqual(out["hazardMultiplier"], 1.3)
        self.assertEqual(out["power"]["dailyWh"], 350)
        self.assertEqual(out["medical"]["medicationBufferDays"], 21)

    def test_expiration_and_exports(self):
        items = [
            {"id": "1", "name": "Water Jugs", "category": "Water", "quantity": 4, "unit": "5-gal", "location": "Garage", "expiresOn": "2027-01-10"},
            {"id": "2", "name": "First-Aid Ointment", "category": "Medication", "quantity": 2, "unit": "tubes", "location": "Kit", "expiresOn": "2026-12-01"},
        ]
        res = analyze_expiration(items, "2026-12-27")
        self.assertEqual(res["counts"]["expired"], 1)
        self.assertEqual(res["counts"]["due30"], 1)
        csv_text = inventory_to_csv(items, "2026-12-27")
        self.assertIn("First-Aid Ointment", csv_text)
        ics_text = inventory_to_ical(items)
        self.assertIn("BEGIN:VCALENDAR", ics_text)
        self.assertIn("TRIGGER:-P30D", ics_text)


if __name__ == "__main__":
    unittest.main()
