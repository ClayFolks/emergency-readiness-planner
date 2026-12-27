/*!
 * Emergency & Disaster Readiness Planner — Core Engine (UMD, zero dependencies).
 * Works identically in browser JS, Node.js, and React Native.
 */
// Made by Farbod Yekta.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.ERPEngine = factory(); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var HAZARD_MULTIPLIERS = {
    'hurricane': 1.25,
    'winter-storm': 1.1,
    'wildfire': 1.15,
    'earthquake': 1.3,
    'power-outage': 1.0
  };

  var HAZARDS = [
    { id: 'hurricane', name: 'Hurricane / Tropical Storm', recommendedDays: 7, waterMultiplier: 1.25, powerRisk: 'High (3–10 day outage)', evacRisk: 'High', notes: 'Fill bathtubs/bladders before landfall, stage waterproof document pouch, pre-cool refrigerator.' },
    { id: 'winter-storm', name: 'Severe Winter Storm / Ice', recommendedDays: 7, waterMultiplier: 1.1, powerRisk: 'High (heating & pipe freeze)', evacRisk: 'Low–Moderate', notes: 'Know main water shutoff to prevent burst pipes, stage non-electric thermal layers, never run generators indoors.' },
    { id: 'wildfire', name: 'Wildfire / Smoke Evacuation', recommendedDays: 3, waterMultiplier: 1.15, powerRisk: 'Moderate–High (PSPS)', evacRisk: 'Critical (15-min go-bag)', notes: 'Keep go-bags under 15% body weight, pack N95/P100 respirators, pre-plan two opposite evacuation routes.' },
    { id: 'earthquake', name: 'Earthquake', recommendedDays: 14, waterMultiplier: 1.3, powerRisk: 'High (infrastructure damage)', evacRisk: 'Moderate', notes: 'Stage non-sparking gas shutoff wrench at meter, keep sturdy shoes & headlamp by beds, expect delayed municipal water.' },
    { id: 'power-outage', name: 'Extended Grid / Power Outage', recommendedDays: 7, waterMultiplier: 1.0, powerRisk: 'Critical (medical & cold-chain)', evacRisk: 'Low', notes: 'Prioritize medical device Wh budgets (CPAP, insulin coolers), rotate freezer packs, maintain NOAA radio.' }
  ];

  var DEFAULT_APPLIANCES = [
    { id: 'cpap', name: 'CPAP Machine (DC mode)', watts: 40, hoursPerDay: 8, critical: true, enabled: false },
    { id: 'fridge', name: 'Refrigerator (cycling)', watts: 150, hoursPerDay: 8, critical: true, enabled: true },
    { id: 'phones', name: 'Smartphones & Power Banks (x2)', watts: 18, hoursPerDay: 3, critical: true, enabled: true },
    { id: 'radio', name: 'NOAA Emergency Radio / Comms', watts: 5, hoursPerDay: 6, critical: true, enabled: true },
    { id: 'router', name: 'Modem / Wi-Fi Router', watts: 15, hoursPerDay: 12, critical: false, enabled: true },
    { id: 'lights', name: 'LED Area Lanterns (x3)', watts: 12, hoursPerDay: 6, critical: false, enabled: true },
    { id: 'medcooler', name: 'Medication Mini-Cooler (12V)', watts: 35, hoursPerDay: 12, critical: true, enabled: false }
  ];

  var GOBAG_PRESETS = [
    { name: 'Water (3L Hydration Bladder / Bottles)', category: 'Water', weightLbs: 6.6 },
    { name: 'Water Filter Straw / Squeeze Kit', category: 'Water', weightLbs: 0.3 },
    { name: '72-Hour High-Calorie Rations (3600 kcal)', category: 'Water', weightLbs: 2.0 },
    { name: 'Emergency Bivy / Thermal Shelter Tarp', category: 'Shelter', weightLbs: 1.4 },
    { name: 'Compact Sleeping Bag / Wool Blanket', category: 'Shelter', weightLbs: 2.8 },
    { name: 'IFAK Trauma & First-Aid Kit', category: 'Medical', weightLbs: 1.8 },
    { name: '7-Day Prescription Medication Pouch', category: 'Medical', weightLbs: 0.4 },
    { name: 'N95 / P100 Respirators (5-pack)', category: 'Medical', weightLbs: 0.3 },
    { name: 'Waterproof Document Pouch + USB + Cash', category: 'Docs', weightLbs: 0.6 },
    { name: 'NOAA Hand-Crank Radio + Walkie-Talkie', category: 'Comms', weightLbs: 1.1 },
    { name: '20,000 mAh Power Bank + Cables', category: 'Comms', weightLbs: 0.9 },
    { name: 'Headlamp + Spare Lithium Batteries', category: 'Tools', weightLbs: 0.4 },
    { name: 'Multi-Tool + Heavy Work Gloves + Duct Tape', category: 'Tools', weightLbs: 1.5 },
    { name: 'Change of Weather-Appropriate Clothes', category: 'Shelter', weightLbs: 3.2 }
  ];

  var LITERS_PER_GALLON = 3.78541;
  var KG_PER_LB = 0.453592;

  function round2(n) { return Math.round(n * 100) / 100; }

  function calculateSupplies(profile) {
    profile = profile || {};
    var adults = Math.max(0, Number(profile.adults) || 0);
    var children = Math.max(0, Number(profile.children) || 0);
    var infants = Math.max(0, Number(profile.infants) || 0);
    var seniors = Math.max(0, Number(profile.seniors) || 0);
    var pets = Math.max(0, Number(profile.pets) || 0);
    var days = Math.max(1, Math.min(90, Number(profile.days) || 3));
    var mult = HAZARD_MULTIPLIERS[profile.hazardId] || 1.0;

    var totalPeople = adults + children + infants + seniors;
    var dailyDrinkingGal = (adults * 1.0 + children * 0.75 + infants * 0.5 + seniors * 1.0 + pets * 0.35) * mult;
    var dailySanitationGal = (adults * 0.5 + children * 0.4 + infants * 0.5 + seniors * 0.6 + pets * 0.1) * mult;

    var drinkingGallons = round2(dailyDrinkingGal * days);
    var sanitationGallons = round2(dailySanitationGal * days);
    var totalGallons = round2(drinkingGallons + sanitationGallons);
    var totalLiters = round2(totalGallons * LITERS_PER_GALLON);

    var dailyCalories = Math.round(adults * 2100 + children * 1600 + infants * 850 + seniors * 1850 + pets * 450);
    var totalCalories = dailyCalories * days;
    var shelfStableMeals = Math.ceil(totalCalories / 650);
    var emergencyBars3600 = Math.ceil(totalCalories / 3600);

    var dailyWh = 0;
    var criticalDailyWh = 0;
    var apps = profile.appliances || [];
    for (var i = 0; i < apps.length; i++) {
      if (!apps[i].enabled) continue;
      var wh = Math.max(0, Number(apps[i].watts) || 0) * Math.max(0, Number(apps[i].hoursPerDay) || 0);
      dailyWh += wh;
      if (apps[i].critical) criticalDailyWh += wh;
    }
    dailyWh = Math.round(dailyWh);
    criticalDailyWh = Math.round(criticalDailyWh);
    var totalWh = dailyWh * days;
    var recommendedBatteryWh = Math.ceil(dailyWh * Math.min(days, 3) * 1.2);
    var solarWattsRecommended = dailyWh > 0 ? Math.ceil((dailyWh * 1.25) / 4) : 0;

    var medicationBufferDays = profile.hasMedicalNeeds ? Math.max(days + 7, 14) : Math.max(days, 7);
    var firstAidKitTier = (profile.hasMedicalNeeds || days >= 14)
      ? 'Medical-Priority Multi-Week + Trauma'
      : (totalPeople >= 4 || days >= 7)
        ? 'Extended Family + Trauma'
        : 'Standard Household IFAK';

    return {
      totalPeople: totalPeople,
      totalPets: pets,
      days: days,
      hazardMultiplier: mult,
      water: {
        drinkingGallons: drinkingGallons,
        sanitationGallons: sanitationGallons,
        totalGallons: totalGallons,
        totalLiters: totalLiters,
        fiveGallonJugs: Math.ceil(totalGallons / 5),
        cases24Pack16oz: Math.ceil(totalGallons / 3.0)
      },
      calories: {
        dailyCalories: dailyCalories,
        totalCalories: totalCalories,
        shelfStableMeals: shelfStableMeals,
        emergencyBars3600: emergencyBars3600
      },
      power: {
        dailyWh: dailyWh,
        criticalDailyWh: criticalDailyWh,
        totalWh: totalWh,
        recommendedBatteryWh: recommendedBatteryWh,
        solarWattsRecommended: solarWattsRecommended
      },
      medical: {
        medicationBufferDays: medicationBufferDays,
        firstAidKitTier: firstAidKitTier,
        waterPurificationTablets: Math.ceil(totalLiters * 1.2),
        specialDietFlag: Boolean(profile.hasSpecialDiet)
      }
    };
  }

  function analyzeExpiration(items, todayIso) {
    items = items || [];
    var refDate = todayIso ? new Date(todayIso + 'T00:00:00Z') : new Date();
    var refMs = Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), refDate.getUTCDate());
    var counts = { expired: 0, due30: 0, due90: 0, good: 0, total: items.length };
    var enriched = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var exp = new Date((it.expiresOn || '2099-01-01') + 'T00:00:00Z');
      var expMs = Date.UTC(exp.getUTCFullYear(), exp.getUTCMonth(), exp.getUTCDate());
      var daysRemaining = Math.floor((expMs - refMs) / 86400000);
      var status = 'good';
      if (daysRemaining < 0) { status = 'expired'; counts.expired++; }
      else if (daysRemaining <= 30) { status = 'due30'; counts.due30++; }
      else if (daysRemaining <= 90) { status = 'due90'; counts.due90++; }
      else { status = 'good'; counts.good++; }
      enriched.push(Object.assign({}, it, { daysRemaining: daysRemaining, status: status }));
    }
    enriched.sort(function (a, b) { return a.daysRemaining - b.daysRemaining; });
    return { items: enriched, counts: counts };
  }

  function evaluateGoBag(profile) {
    profile = profile || {};
    var bw = Math.max(20, Number(profile.bodyWeightLbs) || 150);
    var totalLbs = 0;
    var packedCount = 0;
    var byCategory = { Water: 0, Shelter: 0, Medical: 0, Docs: 0, Comms: 0, Tools: 0 };
    var items = profile.items || [];
    for (var i = 0; i < items.length; i++) {
      var w = Math.max(0, Number(items[i].weightLbs) || 0);
      totalLbs += w;
      if (items[i].packed) packedCount++;
      if (Object.prototype.hasOwnProperty.call(byCategory, items[i].category)) {
        byCategory[items[i].category] = round2(byCategory[items[i].category] + w);
      }
    }
    totalLbs = round2(totalLbs);
    var totalKg = round2(totalLbs * KG_PER_LB);
    var bodyWeightPct = round2((totalLbs / bw) * 100);
    var maxRecommendedLbs = round2(bw * 0.15);
    var status = bodyWeightPct > 15 ? 'overload' : bodyWeightPct > 12 ? 'caution' : 'optimal';
    return {
      personName: profile.personName || 'Household Member',
      bodyWeightLbs: bw,
      totalLbs: totalLbs,
      totalKg: totalKg,
      bodyWeightPct: bodyWeightPct,
      maxRecommendedLbs: maxRecommendedLbs,
      status: status,
      packedCount: packedCount,
      totalItems: items.length,
      byCategory: byCategory
    };
  }

  function computeReadinessScore(state, todayIso) {
    var score = 20; // baseline for configured household profile
    var exp = analyzeExpiration(state.inventory || [], todayIso);
    if (exp.counts.total > 0) {
      var healthyRatio = (exp.counts.good + exp.counts.due90 * 0.7) / exp.counts.total;
      score += Math.round(healthyRatio * 30);
    }
    var bags = state.goBags || [];
    if (bags.length > 0) {
      var bagPts = 0;
      for (var i = 0; i < bags.length; i++) {
        var ev = evaluateGoBag(bags[i]);
        var packRatio = ev.totalItems > 0 ? ev.packedCount / ev.totalItems : 0;
        var weightFactor = ev.status === 'overload' ? 0.6 : 1.0;
        bagPts += packRatio * weightFactor;
      }
      score += Math.round((bagPts / bags.length) * 25);
    }
    var shutoffs = state.shutoffs || {};
    var filledShutoffs = ['gas', 'water', 'electric', 'evacPrimary', 'iceContact'].filter(function (k) {
      return shutoffs[k] && String(shutoffs[k]).trim().length > 2;
    }).length;
    score += Math.round((filledShutoffs / 5) * 25);
    return Math.max(0, Math.min(100, score));
  }

  function inventoryToCsv(items, todayIso) {
    var analysis = analyzeExpiration(items, todayIso);
    var headers = ['ID', 'Name', 'Category', 'Quantity', 'Unit', 'Location', 'ExpiresOn', 'DaysRemaining', 'Status', 'Notes'];
    function esc(v) {
      var s = String(v == null ? '' : v);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    var lines = [headers.join(',')];
    for (var i = 0; i < analysis.items.length; i++) {
      var it = analysis.items[i];
      lines.push([it.id, it.name, it.category, it.quantity, it.unit, it.location, it.expiresOn, it.daysRemaining, it.status, it.notes || ''].map(esc).join(','));
    }
    return lines.join('\r\n') + '\r\n';
  }

  function inventoryToIcal(items) {
    var nowStamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ClayFolks//Emergency Readiness Planner//EN',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:Emergency Supply Rotation Reminders'
    ];
    for (var i = 0; i < (items || []).length; i++) {
      var it = items[i];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(it.expiresOn || '')) continue;
      var dt = it.expiresOn.replace(/-/g, '');
      var uid = 'erp-' + String(it.id || i).replace(/[^a-zA-Z0-9_-]/g, '') + '@clayfolks.local';
      var summary = ('Rotate/Replace: ' + it.name + ' (' + it.quantity + ' ' + it.unit + ')').replace(/[\r\n,;]/g, ' ');
      var desc = ('Category: ' + it.category + ' | Location: ' + it.location + (it.notes ? ' | ' + it.notes : '')).replace(/[\r\n,;]/g, ' ');
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + uid,
        'DTSTAMP:' + nowStamp,
        'DTSTART;VALUE=DATE:' + dt,
        'SUMMARY:' + summary,
        'DESCRIPTION:' + desc,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:30-day advance rotation notice for ' + String(it.name || '').replace(/[\r\n,;]/g, ' '),
        'TRIGGER:-P30D',
        'END:VALARM',
        'END:VEVENT'
      );
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  return {
    HAZARDS: HAZARDS,
    HAZARD_MULTIPLIERS: HAZARD_MULTIPLIERS,
    DEFAULT_APPLIANCES: DEFAULT_APPLIANCES,
    GOBAG_PRESETS: GOBAG_PRESETS,
    LITERS_PER_GALLON: LITERS_PER_GALLON,
    KG_PER_LB: KG_PER_LB,
    calculateSupplies: calculateSupplies,
    analyzeExpiration: analyzeExpiration,
    evaluateGoBag: evaluateGoBag,
    computeReadinessScore: computeReadinessScore,
    inventoryToCsv: inventoryToCsv,
    inventoryToIcal: inventoryToIcal
  };
});
