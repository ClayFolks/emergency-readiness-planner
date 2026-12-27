#!/usr/bin/env python3
# Made by Farbod Yekta.
"""Emergency & Disaster Readiness Planner — Python 3 CLI for batch audits, CSV & iCal export."""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import io
import json
import math
import sys
from pathlib import Path
from typing import Any

HAZARD_MULTIPLIERS = {
    "hurricane": 1.25,
    "winter-storm": 1.10,
    "wildfire": 1.15,
    "earthquake": 1.30,
    "power-outage": 1.00,
}

LITERS_PER_GALLON = 3.78541
KG_PER_LB = 0.453592


def calculate_supplies(profile: dict[str, Any]) -> dict[str, Any]:
    adults = max(0, int(profile.get("adults", 0)))
    children = max(0, int(profile.get("children", 0)))
    infants = max(0, int(profile.get("infants", 0)))
    seniors = max(0, int(profile.get("seniors", 0)))
    pets = max(0, int(profile.get("pets", 0)))
    days = max(1, min(90, int(profile.get("days", 3))))
    hazard_id = str(profile.get("hazardId", "power-outage"))
    mult = HAZARD_MULTIPLIERS.get(hazard_id, 1.0)

    drinking = round((adults * 1.0 + children * 0.75 + infants * 0.5 + seniors * 1.0 + pets * 0.35) * mult * days, 2)
    sanitation = round((adults * 0.5 + children * 0.4 + infants * 0.5 + seniors * 0.6 + pets * 0.1) * mult * days, 2)
    total_gal = round(drinking + sanitation, 2)
    total_liters = round(total_gal * LITERS_PER_GALLON, 2)

    daily_cal = adults * 2100 + children * 1600 + infants * 850 + seniors * 1850 + pets * 450
    total_cal = daily_cal * days

    daily_wh = 0
    critical_wh = 0
    for app in profile.get("appliances", []):
        if not app.get("enabled", False):
            continue
        wh = max(0.0, float(app.get("watts", 0))) * max(0.0, float(app.get("hoursPerDay", 0)))
        daily_wh += wh
        if app.get("critical", False):
            critical_wh += wh

    daily_wh_i = round(daily_wh)
    med_days = max(days + 7, 14) if profile.get("hasMedicalNeeds") else max(days, 7)

    return {
        "totalPeople": adults + children + infants + seniors,
        "totalPets": pets,
        "days": days,
        "hazardMultiplier": mult,
        "water": {
            "drinkingGallons": drinking,
            "sanitationGallons": sanitation,
            "totalGallons": total_gal,
            "totalLiters": total_liters,
            "fiveGallonJugs": math.ceil(total_gal / 5.0),
        },
        "calories": {
            "dailyCalories": daily_cal,
            "totalCalories": total_cal,
            "shelfStableMeals": math.ceil(total_cal / 650.0),
        },
        "power": {
            "dailyWh": daily_wh_i,
            "criticalDailyWh": round(critical_wh),
            "totalWh": daily_wh_i * days,
            "recommendedBatteryWh": math.ceil(daily_wh_i * min(days, 3) * 1.2),
        },
        "medical": {
            "medicationBufferDays": med_days,
            "waterPurificationTablets": math.ceil(total_liters * 1.2),
        },
    }


def analyze_expiration(items: list[dict[str, Any]], today_iso: str | None = None) -> dict[str, Any]:
    ref = dt.date.fromisoformat(today_iso) if today_iso else dt.date.today()
    counts = {"expired": 0, "due30": 0, "due90": 0, "good": 0, "total": len(items)}
    enriched = []
    for item in items:
        exp_str = str(item.get("expiresOn", "2099-01-01"))
        exp = dt.date.fromisoformat(exp_str)
        rem = (exp - ref).days
        if rem < 0:
            status = "expired"
        elif rem <= 30:
            status = "due30"
        elif rem <= 90:
            status = "due90"
        else:
            status = "good"
        counts[status] += 1
        enriched.append({**item, "daysRemaining": rem, "status": status})
    enriched.sort(key=lambda x: x["daysRemaining"])
    return {"items": enriched, "counts": counts}


def inventory_to_csv(items: list[dict[str, Any]], today_iso: str | None = None) -> str:
    analysis = analyze_expiration(items, today_iso)
    buf = io.StringIO()
    writer = csv.writer(buf, lineterminator="\r\n")
    writer.writerow(["ID", "Name", "Category", "Quantity", "Unit", "Location", "ExpiresOn", "DaysRemaining", "Status"])
    for it in analysis["items"]:
        writer.writerow([
            it.get("id", ""), it.get("name", ""), it.get("category", ""),
            it.get("quantity", 0), it.get("unit", ""), it.get("location", ""),
            it.get("expiresOn", ""), it["daysRemaining"], it["status"],
        ])
    return buf.getvalue()


def inventory_to_ical(items: list[dict[str, Any]]) -> str:
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//ClayFolks//Emergency Readiness Planner CLI//EN",
        "CALSCALE:GREGORIAN",
        "X-WR-CALNAME:Emergency Supply Rotation Reminders",
    ]
    for idx, it in enumerate(items):
        exp = str(it.get("expiresOn", ""))
        if len(exp) != 10:
            continue
        dt_val = exp.replace("-", "")
        uid = f"erp-cli-{it.get('id', idx)}@clayfolks.local"
        summary = f"Rotate/Replace: {it.get('name', 'Item')} ({it.get('quantity', 1)} {it.get('unit', '')})"
        lines.extend([
            "BEGIN:VEVENT",
            f"UID:{uid}",
            f"DTSTAMP:{stamp}",
            f"DTSTART;VALUE=DATE:{dt_val}",
            f"SUMMARY:{summary}",
            "BEGIN:VALARM",
            "ACTION:DISPLAY",
            f"DESCRIPTION:30-day advance notice for {it.get('name', 'Item')}",
            "TRIGGER:-P30D",
            "END:VALARM",
            "END:VEVENT",
        ])
    lines.append("END:VCALENDAR")
    return "\r\n".join(lines) + "\r\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Emergency & Disaster Readiness Planner CLI")
    parser.add_argument("input", help="Path to household plan JSON file")
    parser.add_argument("--today", default=None, help="Reference date YYYY-MM-DD")
    parser.add_argument("--csv-out", default=None, help="Optional path to export FIFO inventory CSV")
    parser.add_argument("--ics-out", default=None, help="Optional path to export iCal rotation reminders")
    args = parser.parse_args(argv)

    data = json.loads(Path(args.input).read_text(encoding="utf-8"))
    supplies = calculate_supplies(data.get("profile", {}))
    expiration = analyze_expiration(data.get("inventory", []), args.today)

    if args.csv_out:
        Path(args.csv_out).write_text(inventory_to_csv(data.get("inventory", []), args.today), encoding="utf-8")
    if args.ics_out:
        Path(args.ics_out).write_text(inventory_to_ical(data.get("inventory", [])), encoding="utf-8")

    print(json.dumps({"supplies": supplies, "expirationCounts": expiration["counts"]}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
