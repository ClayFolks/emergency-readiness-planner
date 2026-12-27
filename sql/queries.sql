-- Made by Farbod Yekta.
-- Analytical queries for Emergency & Disaster Readiness Planner

-- 1. FIFO Expiration Alert Queue (Expired, Due in 30d, Due in 90d, Good)
SELECT
  id,
  name,
  category,
  quantity,
  unit,
  location,
  expires_on,
  CAST(julianday(expires_on) - julianday('now') AS INTEGER) AS days_remaining,
  CASE
    WHEN julianday(expires_on) < julianday('now') THEN 'EXPIRED'
    WHEN julianday(expires_on) <= julianday('now', '+30 days') THEN 'DUE_30D'
    WHEN julianday(expires_on) <= julianday('now', '+90 days') THEN 'DUE_90D'
    ELSE 'GOOD'
  END AS rotation_status
FROM inventory_items
ORDER BY expires_on ASC;

-- 2. Go-Bag Weight Compliance Audit (>15% Body Weight Warning)
SELECT * FROM v_gobag_weight_audit ORDER BY body_weight_pct DESC;

-- 3. Household Baseline Water & Calorie Targets
SELECT
  name,
  (adults + children + infants + seniors) AS total_people,
  pets,
  outage_days,
  ROUND(((adults * 1.5 + children * 1.15 + infants * 1.0 + seniors * 1.6 + pets * 0.45) * outage_days), 2) AS baseline_water_gallons,
  ((adults * 2100 + children * 1600 + infants * 850 + seniors * 1850 + pets * 450) * outage_days) AS total_calories
FROM households;
