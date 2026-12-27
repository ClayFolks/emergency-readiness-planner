-- Made by Farbod Yekta.
-- Emergency & Disaster Readiness Planner — SQLite Schema

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS households (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  adults INTEGER NOT NULL DEFAULT 2 CHECK (adults >= 0),
  children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
  infants INTEGER NOT NULL DEFAULT 0 CHECK (infants >= 0),
  seniors INTEGER NOT NULL DEFAULT 0 CHECK (seniors >= 0),
  pets INTEGER NOT NULL DEFAULT 0 CHECK (pets >= 0),
  outage_days INTEGER NOT NULL DEFAULT 7 CHECK (outage_days BETWEEN 1 AND 90),
  hazard_id TEXT NOT NULL DEFAULT 'hurricane',
  has_medical_needs INTEGER NOT NULL DEFAULT 0 CHECK (has_medical_needs IN (0, 1)),
  has_special_diet INTEGER NOT NULL DEFAULT 0 CHECK (has_special_diet IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  household_id INTEGER NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Food', 'Water', 'Batteries', 'Fire Extinguisher', 'Medication', 'Other')),
  quantity REAL NOT NULL CHECK (quantity >= 0),
  unit TEXT NOT NULL,
  location TEXT NOT NULL,
  expires_on TEXT NOT NULL,
  rotation_months INTEGER DEFAULT 6,
  notes TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_inventory_expires ON inventory_items(expires_on);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory_items(category);

CREATE TABLE IF NOT EXISTS gobag_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  household_id INTEGER NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  person_name TEXT NOT NULL,
  body_weight_lbs REAL NOT NULL CHECK (body_weight_lbs >= 20)
);

CREATE TABLE IF NOT EXISTS gobag_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gobag_id INTEGER NOT NULL REFERENCES gobag_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Water', 'Shelter', 'Medical', 'Docs', 'Comms', 'Tools')),
  weight_lbs REAL NOT NULL CHECK (weight_lbs >= 0),
  packed INTEGER NOT NULL DEFAULT 0 CHECK (packed IN (0, 1))
);

CREATE TABLE IF NOT EXISTS utility_shutoffs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  household_id INTEGER NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  utility_type TEXT NOT NULL CHECK (utility_type IN ('Gas', 'Water', 'Electric', 'Solar/Generator')),
  location_desc TEXT NOT NULL,
  tool_required TEXT DEFAULT '',
  tool_location TEXT DEFAULT '',
  verified_on TEXT
);

CREATE TABLE IF NOT EXISTS ice_contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  household_id INTEGER NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  relationship TEXT NOT NULL,
  phone TEXT NOT NULL,
  is_out_of_area INTEGER NOT NULL DEFAULT 1 CHECK (is_out_of_area IN (0, 1)),
  rally_point TEXT DEFAULT ''
);

CREATE VIEW IF NOT EXISTS v_gobag_weight_audit AS
SELECT
  g.id AS gobag_id,
  g.person_name,
  g.body_weight_lbs,
  ROUND(COALESCE(SUM(i.weight_lbs), 0), 2) AS total_lbs,
  ROUND(COALESCE(SUM(i.weight_lbs), 0) * 0.453592, 2) AS total_kg,
  ROUND((COALESCE(SUM(i.weight_lbs), 0) / g.body_weight_lbs) * 100.0, 2) AS body_weight_pct,
  CASE
    WHEN (COALESCE(SUM(i.weight_lbs), 0) / g.body_weight_lbs) * 100.0 > 15.0 THEN 'OVERLOAD'
    WHEN (COALESCE(SUM(i.weight_lbs), 0) / g.body_weight_lbs) * 100.0 > 12.0 THEN 'CAUTION'
    ELSE 'OPTIMAL'
  END AS load_status
FROM gobag_profiles g
LEFT JOIN gobag_items i ON i.gobag_id = g.id
GROUP BY g.id;
