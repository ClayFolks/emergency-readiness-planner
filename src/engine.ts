// Made by Farbod Yekta.
// Emergency & Disaster Readiness Planner — Core TypeScript Calculation Engine

export type HazardId = "hurricane" | "winter-storm" | "wildfire" | "earthquake" | "power-outage";
export type ExpirationStatus = "expired" | "due30" | "due90" | "good";
export type GoBagCategory = "Water" | "Shelter" | "Medical" | "Docs" | "Comms" | "Tools";

export interface ApplianceLoad {
  id: string;
  name: string;
  watts: number;
  hoursPerDay: number;
  critical: boolean;
  enabled: boolean;
}

export interface HouseholdProfile {
  adults: number;
  children: number;
  infants: number;
  seniors: number;
  pets: number;
  days: number;
  hazardId: HazardId;
  hasMedicalNeeds: boolean;
  hasSpecialDiet: boolean;
  appliances: ApplianceLoad[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "Food" | "Water" | "Batteries" | "Fire Extinguisher" | "Medication" | "Other";
  quantity: number;
  unit: string;
  location: string;
  expiresOn: string; // YYYY-MM-DD
  rotationMonths?: number;
  notes?: string;
}

export interface GoBagItem {
  id: string;
  name: string;
  category: GoBagCategory;
  weightLbs: number;
  packed: boolean;
}

export interface GoBagProfile {
  id: string;
  personName: string;
  bodyWeightLbs: number;
  items: GoBagItem[];
}

export const HAZARD_MULTIPLIERS: Record<HazardId, number> = {
  "hurricane": 1.25,
  "winter-storm": 1.1,
  "wildfire": 1.15,
  "earthquake": 1.3,
  "power-outage": 1.0,
};

export const LITERS_PER_GALLON = 3.78541;
export const KG_PER_LB = 0.453592;

export function calculateSupplies(profile: HouseholdProfile) {
  const adults = Math.max(0, Number(profile.adults) || 0);
  const children = Math.max(0, Number(profile.children) || 0);
  const infants = Math.max(0, Number(profile.infants) || 0);
  const seniors = Math.max(0, Number(profile.seniors) || 0);
  const pets = Math.max(0, Number(profile.pets) || 0);
  const days = Math.max(1, Math.min(90, Number(profile.days) || 3));
  const mult = HAZARD_MULTIPLIERS[profile.hazardId] ?? 1.0;

  const totalPeople = adults + children + infants + seniors;

  const dailyDrinkingGal = (adults * 1.0 + children * 0.75 + infants * 0.5 + seniors * 1.0 + pets * 0.35) * mult;
  const dailySanitationGal = (adults * 0.5 + children * 0.4 + infants * 0.5 + seniors * 0.6 + pets * 0.1) * mult;
  const drinkingGallons = round2(dailyDrinkingGal * days);
  const sanitationGallons = round2(dailySanitationGal * days);
  const totalGallons = round2(drinkingGallons + sanitationGallons);
  const totalLiters = round2(totalGallons * LITERS_PER_GALLON);

  const dailyCalories = Math.round(adults * 2100 + children * 1600 + infants * 850 + seniors * 1850 + pets * 450);
  const totalCalories = dailyCalories * days;
  const shelfStableMeals = Math.ceil(totalCalories / 650);
  const emergencyBars3600 = Math.ceil(totalCalories / 3600);

  let dailyWh = 0;
  let criticalDailyWh = 0;
  for (const app of profile.appliances || []) {
    if (!app.enabled) continue;
    const wh = Math.max(0, Number(app.watts) || 0) * Math.max(0, Number(app.hoursPerDay) || 0);
    dailyWh += wh;
    if (app.critical) criticalDailyWh += wh;
  }
  dailyWh = Math.round(dailyWh);
  criticalDailyWh = Math.round(criticalDailyWh);
  const totalWh = dailyWh * days;
  const recommendedBatteryWh = Math.ceil(dailyWh * Math.min(days, 3) * 1.2);
  const solarWattsRecommended = dailyWh > 0 ? Math.ceil((dailyWh * 1.25) / 4) : 0;

  const medicationBufferDays = profile.hasMedicalNeeds ? Math.max(days + 7, 14) : Math.max(days, 7);
  const firstAidKitTier = profile.hasMedicalNeeds || days >= 14
    ? "Medical-Priority Multi-Week + Trauma"
    : totalPeople >= 4 || days >= 7
      ? "Extended Family + Trauma"
      : "Standard Household IFAK";

  return {
    totalPeople,
    totalPets: pets,
    days,
    hazardMultiplier: mult,
    water: {
      drinkingGallons,
      sanitationGallons,
      totalGallons,
      totalLiters,
      fiveGallonJugs: Math.ceil(totalGallons / 5),
      cases24Pack16oz: Math.ceil(totalGallons / 3.0),
    },
    calories: {
      dailyCalories,
      totalCalories,
      shelfStableMeals,
      emergencyBars3600,
    },
    power: {
      dailyWh,
      criticalDailyWh,
      totalWh,
      recommendedBatteryWh,
      solarWattsRecommended,
    },
    medical: {
      medicationBufferDays,
      firstAidKitTier,
      waterPurificationTablets: Math.ceil(totalLiters * 1.2),
      specialDietFlag: Boolean(profile.hasSpecialDiet),
    },
  };
}

export function analyzeExpiration(items: InventoryItem[], todayIso?: string) {
  const refDate = todayIso ? new Date(todayIso + "T00:00:00Z") : new Date();
  const refMs = Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth(), refDate.getUTCDate());
  const counts = { expired: 0, due30: 0, due90: 0, good: 0, total: items.length };

  const enriched = items.map((item) => {
    const exp = new Date((item.expiresOn || "2099-01-01") + "T00:00:00Z");
    const expMs = Date.UTC(exp.getUTCFullYear(), exp.getUTCMonth(), exp.getUTCDate());
    const daysRemaining = Math.floor((expMs - refMs) / 86400000);
    let status: ExpirationStatus = "good";
    if (daysRemaining < 0) { status = "expired"; counts.expired++; }
    else if (daysRemaining <= 30) { status = "due30"; counts.due30++; }
    else if (daysRemaining <= 90) { status = "due90"; counts.due90++; }
    else { status = "good"; counts.good++; }
    return { ...item, daysRemaining, status };
  });

  enriched.sort((a, b) => a.daysRemaining - b.daysRemaining);
  return { items: enriched, counts };
}

export function evaluateGoBag(profile: GoBagProfile) {
  const bw = Math.max(20, Number(profile.bodyWeightLbs) || 150);
  let totalLbs = 0;
  let packedCount = 0;
  const byCategory: Record<GoBagCategory, number> = {
    Water: 0, Shelter: 0, Medical: 0, Docs: 0, Comms: 0, Tools: 0,
  };

  for (const it of profile.items || []) {
    const w = Math.max(0, Number(it.weightLbs) || 0);
    totalLbs += w;
    if (it.packed) packedCount++;
    if (it.category in byCategory) byCategory[it.category] = round2(byCategory[it.category] + w);
  }
  totalLbs = round2(totalLbs);
  const totalKg = round2(totalLbs * KG_PER_LB);
  const bodyWeightPct = round2((totalLbs / bw) * 100);
  const maxRecommendedLbs = round2(bw * 0.15);
  const status = bodyWeightPct > 15 ? "overload" : bodyWeightPct > 12 ? "caution" : "optimal";

  return {
    personName: profile.personName,
    bodyWeightLbs: bw,
    totalLbs,
    totalKg,
    bodyWeightPct,
    maxRecommendedLbs,
    status,
    packedCount,
    totalItems: (profile.items || []).length,
    byCategory,
  };
}

export function inventoryToCsv(items: InventoryItem[], todayIso?: string): string {
  const analysis = analyzeExpiration(items, todayIso);
  const headers = ["ID", "Name", "Category", "Quantity", "Unit", "Location", "ExpiresOn", "DaysRemaining", "Status", "Notes"];
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const lines = [headers.join(",")];
  for (const it of analysis.items) {
    lines.push([it.id, it.name, it.category, it.quantity, it.unit, it.location, it.expiresOn, it.daysRemaining, it.status, it.notes || ""].map(esc).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

export function inventoryToIcal(items: InventoryItem[]): string {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ClayFolks//Emergency Readiness Planner//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:Emergency Supply Rotation Reminders",
  ];
  for (const it of items) {
    if (!/^d{4}-d{2}-d{2}$/.test(it.expiresOn || "")) continue;
    const dt = it.expiresOn.replace(/-/g, "");
    const uid = `erp-${it.id.replace(/[^a-zA-Z0-9_-]/g, "")}@clayfolks.local`;
    const summary = `Rotate/Replace: ${it.name} (${it.quantity} ${it.unit})`.replace(/[\r\n,;]/g, " ");
    const desc = `Category: ${it.category} | Location: ${it.location}${it.notes ? " | " + it.notes : ""}`.replace(/[\r\n,;]/g, " ");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:30-day advance rotation notice for ${it.name}`,
      "TRIGGER:-P30D",
      "END:VALARM",
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
