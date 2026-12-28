# Emergency & Disaster Readiness Planner

Audit-ready household emergency and disaster readiness studio — calculate exact water, calorie, backup power (Wh), and medication reserves, track FIFO supply expirations, audit multi-person go-bag weights against body-weight limits, map home utility shutoffs, and print a complete offline Emergency Binder.

**Live Web App:** https://clayfolks.github.io/emergency-readiness-planner/

**Unlock Pro — $4.99 one-time:** [Buy on Payhip ($4.99)](https://payhip.com/b/yAgK3) · [Buy on Ko-fi ($4.99)](https://ko-fi.com/s/ddecdd9c8a)

---

## Languages & Tech Stack

- **TypeScript (`src/engine.ts`)** — Strongly-typed household supply, expiration, go-bag, CSV, and iCal calculation engine
- **HTML5 + CSS3 + JavaScript (`web/`)** — Offline-first responsive PWA web studio (dark & light themes, print stylesheet, zero external CDN dependencies)
- **React Native + Expo (`mobile/`)** — Cross-platform mobile companion app sharing the core calculation engine and offline Pro unlock sheet
- **Python 3 (`python/readiness_cli.py`)** — Batch household readiness audit CLI with CSV inventory and RFC 5545 `.ics` calendar export + `unittest` suite
- **SQL / SQLite (`sql/schema.sql`, `sql/queries.sql`)** — Normalized relational schema, FIFO expiration alert queries, and `v_gobag_weight_audit` view
- **JSON (`data/hazards.json`, `data/reference-tables.json`)** — Hazard presets (Hurricane, Winter Storm, Wildfire, Earthquake, Power Outage) and reference nutrition/water/power tables
- **REST API + OpenAPI 3.0 (`api/openapi.yaml`, `api/server.mjs`)** — Lightweight local REST server implementing supply, expiration, go-bag, and iCal endpoints

---

## Features (Free & Pro)

### Free Tier
- Household supply engine for 1 household profile (up to 3-day outage duration)
- Exact drinking + sanitation water targets (gallons, liters, 5-gal jugs, bottle cases)
- Daily & total calorie calculator with shelf-stable meal equivalents
- Backup power & battery Wh calculator (CPAP, refrigerator, phones, NOAA radio, router, medical cooler)
- 5 built-in hazard presets and 10 sample FIFO inventory items

### Pro Unlock ($4.99 one-time · `CF-ERP-` or ClayFolks All-Access `CF-ALL-`)
- Extended **7-day, 14-day, and 30-day** household autonomy planning
- **Unlimited Expiration & FIFO Rotation Tracker** (Food, Water, Batteries, Fire Extinguishers, Medications) with status filters and one-click rotation
- **Multi-Person Go-Bag Weight & Loadout Builder** with automatic `>15%` body-weight overload warnings and category weight breakdown
- **Home Utility Shutoffs, Evacuation Routes, Out-of-Area ICE Contacts & Critical Documents Checklist**
- **Print-Ready Offline Emergency Binder (PDF)**, **CSV Inventory Export**, **iCal (`.ics`) 30-day Advance Rotation Reminders**, and **JSON Backup/Restore**

---

## Local Development & Verification

```bash
# Run JS/TS engine and license validation tests
npm test

# Run Python CLI unit tests
python3 -m unittest discover -s python -v

# Start local REST API server (http://localhost:8787)
npm run api:start
```

---

## License

MIT License — `Copyright (c) 2026 ClayFolks`.
