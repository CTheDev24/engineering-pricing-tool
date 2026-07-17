import { DEFAULT_SETTINGS, type ComplexityTier, type PricingInput } from "./schema";

export const createDefaultPricingInput = (tier: ComplexityTier = "tier2"): PricingInput => ({
  quantity: 1, printHoursPerUnit: 0, machineRateCentsPerHour: DEFAULT_SETTINGS.machineRateCentsPerHour,
  spoolPriceCents: 0, spoolWeightGrams: 1000, modelGramsPerUnit: 0, supportGramsPerUnit: 0, purgeGramsPerUnit: 0, scrapGrams: 0,
  additionalWasteBps: 0, materialHandlingBps: DEFAULT_SETTINGS.materialHandlingBps,
  engineeringLabor: [{ id: "engineering", category: "engineering", description: "Engineering labor", hours: 0, hourlyRateCents: DEFAULT_SETTINGS.complexityRates[tier] }],
  fabricationLabor: [{ id: "fabrication", category: "fabrication", description: "Fabrication labor", hours: 0, hourlyRateCents: DEFAULT_SETTINGS.fabricationRateCents }],
  costItems: [], riskBps: DEFAULT_SETTINGS.riskBps.moderate, projectOverheadCents: 0, pricingMethod: DEFAULT_SETTINGS.pricingMethod,
  markupBps: DEFAULT_SETTINGS.markupBps, targetMarginBps: DEFAULT_SETTINGS.targetMarginBps, minimumPriceCents: DEFAULT_SETTINGS.minimumPriceCents,
  serviceSurchargeBps: 0, depositType: "percentage", depositValue: 50, depositReceivedCents: 0,
});

export const SAMPLE_DRAFTS = [
  { id: "ship-hull-completed", name: "Completed ship hull — payment/final quote", category: "Casting pattern or tooling", description: "Approx. 24-inch multi-section ship hull pattern; black PLA test print. Hours, material, and final price require entry.", tier: "tier4" as const, deposit: 5000 },
  { id: "ship-hull-two", name: "Second ship hull — estimate", category: "Casting pattern or tooling", description: "Draft estimate for a second ship hull. Production assumptions require entry.", tier: "tier4" as const, deposit: 0 },
  { id: "pendant-master", name: "Light-pendant mold master — estimate", category: "Mold master or mold pattern", description: "Draft mold master/pattern estimate. Scope and production assumptions require entry.", tier: "tier4" as const, deposit: 0 },
];
