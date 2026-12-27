// Made by Farbod Yekta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Engine = require('../web/engine.js');
const License = require('../web/license-core.js');

test('calculateSupplies computes exact water, calories, power Wh, and medical buffers', () => {
  const res = Engine.calculateSupplies({
    adults: 2,
    children: 1,
    infants: 0,
    seniors: 0,
    pets: 1,
    days: 7,
    hazardId: 'hurricane',
    hasMedicalNeeds: true,
    hasSpecialDiet: false,
    appliances: [
      { id: 'cpap', name: 'CPAP', watts: 40, hoursPerDay: 8, critical: true, enabled: true },
      { id: 'fridge', name: 'Fridge', watts: 150, hoursPerDay: 8, critical: true, enabled: true },
      { id: 'router', name: 'Router', watts: 15, hoursPerDay: 12, critical: false, enabled: false }
    ]
  });
  assert.equal(res.totalPeople, 3);
  assert.equal(res.totalPets, 1);
  assert.equal(res.hazardMultiplier, 1.25);
  // Daily drinking: (2*1 + 1*0.75 + 1*0.35) * 1.25 = 3.1 * 1.25 = 3.875 gal/day -> 7 days = 27.13
  assert.equal(res.water.drinkingGallons, 27.13);
  // Daily calories: 2*2100 + 1600 + 450 = 6250 -> 7 days = 43750
  assert.equal(res.calories.dailyCalories, 6250);
  assert.equal(res.calories.totalCalories, 43750);
  // Daily Wh: 40*8 + 150*8 = 320 + 1200 = 1520 Wh
  assert.equal(res.power.dailyWh, 1520);
  assert.equal(res.power.criticalDailyWh, 1520);
  assert.equal(res.medical.medicationBufferDays, 14);
});

test('analyzeExpiration classifies expired, due30, due90, good and sorts FIFO', () => {
  const items = [
    { id: 'a', name: 'Good Water', category: 'Water', quantity: 5, unit: 'gal', location: 'Garage', expiresOn: '2027-06-01' },
    { id: 'b', name: 'Expired Meds', category: 'Medication', quantity: 1, unit: 'box', location: 'Bath', expiresOn: '2026-12-01' },
    { id: 'c', name: 'Due Soon', category: 'Food', quantity: 6, unit: 'cans', location: 'Pantry', expiresOn: '2027-01-10' },
    { id: 'd', name: 'Due 90', category: 'Batteries', quantity: 12, unit: 'AA', location: 'Drawer', expiresOn: '2027-02-20' }
  ];
  const out = Engine.analyzeExpiration(items, '2026-12-27');
  assert.deepEqual(out.counts, { expired: 1, due30: 1, due90: 1, good: 1, total: 4 });
  assert.equal(out.items[0].id, 'b');
  assert.equal(out.items[1].id, 'c');
  assert.equal(out.items[2].id, 'd');
  assert.equal(out.items[3].id, 'a');
});

test('evaluateGoBag flags >15% body weight overload and computes category totals', () => {
  const ev = Engine.evaluateGoBag({
    id: 'p1',
    personName: 'Alex',
    bodyWeightLbs: 150,
    items: [
      { id: '1', name: 'Water', category: 'Water', weightLbs: 10, packed: true },
      { id: '2', name: 'Shelter', category: 'Shelter', weightLbs: 15, packed: false }
    ]
  });
  assert.equal(ev.totalLbs, 25);
  assert.equal(ev.status, 'overload');
  assert.ok(ev.bodyWeightPct > 15);
  assert.equal(ev.packedCount, 1);
  assert.equal(ev.byCategory.Water, 10);
  assert.equal(ev.byCategory.Shelter, 15);
});

test('inventoryToCsv and inventoryToIcal produce valid RFC exports', () => {
  const items = [
    { id: 'inv-1', name: 'Canned Beans, Black', category: 'Food', quantity: 12, unit: 'cans', location: 'Pantry', expiresOn: '2027-03-15', notes: 'FIFO shelf A' }
  ];
  const csv = Engine.inventoryToCsv(items, '2026-12-27');
  assert.ok(csv.includes('"Canned Beans, Black"'));
  const ics = Engine.inventoryToIcal(items);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270315'));
  assert.ok(ics.includes('TRIGGER:-P30D'));
});

test('ClayFolksLicense validates ERP and ALL keys and rejects wrong-app/malformed keys', () => {
  const erpKey = License.buildKey('ERP', 'ABCD2345');
  const allKey = License.buildKey('ALL', 'WXYZ6789');
  const dsaKey = License.buildKey('DSA', 'ABCD2345');

  assert.equal(License.validate(erpKey, 'emergency-readiness-planner').ok, true);
  assert.equal(License.validate(erpKey, 'ERP').scope, 'app');
  assert.equal(License.validate(allKey, 'emergency-readiness-planner').ok, true);
  assert.equal(License.validate(allKey, 'ERP').scope, 'all');
  assert.equal(License.validate(dsaKey, 'emergency-readiness-planner').ok, false);
  assert.equal(License.validate(dsaKey, 'emergency-readiness-planner').reason, 'wrong-app');
  assert.equal(License.validate('CF-ERP-AAAA-BBBB-CCCC', 'ERP').ok, false);
});
