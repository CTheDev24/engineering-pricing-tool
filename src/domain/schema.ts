import { z } from "zod";

const id = z.string().min(1);
const cents = z.number().int().nonnegative();
const nonnegative = z.number().finite().nonnegative();
const bps = z.number().int().min(0).max(10_000);

export const complexityTierSchema = z.enum(["tier1", "tier2", "tier3", "tier4", "tier5"]);
export type ComplexityTier = z.infer<typeof complexityTierSchema>;
export const COMPLEXITY_DEFAULTS = {
  tier1: { label: "Basic", hourlyRateCents: 3500, revisions: 1 },
  tier2: { label: "Standard", hourlyRateCents: 5000, revisions: 1 },
  tier3: { label: "Advanced", hourlyRateCents: 6500, revisions: 2 },
  tier4: { label: "Tooling", hourlyRateCents: 8000, revisions: 3 },
  tier5: { label: "Specialized", hourlyRateCents: 10000, revisions: 3 },
} as const;

export const clientSchema = z.object({ id, name: z.string(), company: z.string(), email: z.string(), phone: z.string() });
export const uploadedModelSchema = z.object({ id, fileName: z.string(), fileType: z.enum(["stl", "3mf"]), fileSizeBytes: nonnegative });
export const modelAnalysisSchema = z.object({ modelId: id, dimensionsMm: z.object({ x: nonnegative, y: nonnegative, z: nonnegative }).optional(), volumeMm3: nonnegative.optional(), surfaceAreaMm2: nonnegative.optional(), polygonCount: nonnegative.optional(), source: z.enum(["measured", "estimated", "manual"]) });
export const printerProfileSchema = z.object({ id, name: z.string(), machineRateCentsPerHour: cents });
export const materialProfileSchema = z.object({ id, name: z.string(), spoolPriceCents: cents, spoolWeightGrams: nonnegative.positive() });
export const laborItemSchema = z.object({ id, category: z.enum(["engineering", "fabrication"]), description: z.string(), hours: nonnegative, hourlyRateCents: cents });
export const costItemSchema = z.object({ id, description: z.string(), quantity: nonnegative, unitCostCents: cents, markupBps: bps, customerVisible: z.boolean(), category: z.enum(["consumable", "outside", "packaging", "shipping", "overhead"]) });
export const complexityAssessmentSchema = z.object({ tier: complexityTierSchema, recommendedTier: complexityTierSchema.optional(), factors: z.array(z.object({ label: z.string(), points: z.number().int() })), acceptedByUser: z.boolean() });
export const paymentSchema = z.object({ required: z.boolean(), type: z.enum(["fixed", "percentage"]), value: nonnegative, receivedCents: cents, receivedDate: z.string().optional() });

export const pricingInputSchema = z.object({
  quantity: z.number().int().min(1), printHoursPerUnit: nonnegative, machineRateCentsPerHour: cents,
  spoolPriceCents: cents, spoolWeightGrams: nonnegative, modelGramsPerUnit: nonnegative, supportGramsPerUnit: nonnegative,
  purgeGramsPerUnit: nonnegative, scrapGrams: nonnegative, additionalWasteBps: bps, materialHandlingBps: bps,
  engineeringLabor: z.array(laborItemSchema), fabricationLabor: z.array(laborItemSchema), costItems: z.array(costItemSchema),
  riskBps: bps, projectOverheadCents: cents, pricingMethod: z.enum(["markup", "margin"]), markupBps: bps,
  targetMarginBps: z.number().int().min(0).max(9999), minimumPriceCents: cents, manualPriceCents: cents.optional(),
  serviceSurchargeBps: bps, depositType: z.enum(["fixed", "percentage"]), depositValue: nonnegative, depositReceivedCents: cents,
});
export type PricingInput = z.infer<typeof pricingInputSchema>;

export const applicationSettingsSchema = z.object({
  businessName: z.string(), currency: z.string(), machineRateCentsPerHour: cents, fabricationRateCents: cents,
  complexityRates: z.record(complexityTierSchema, cents), materialHandlingBps: bps, riskBps: z.object({ low: bps, moderate: bps, high: bps, experimental: bps }),
  pricingMethod: z.enum(["markup", "margin"]), markupBps: bps, targetMarginBps: z.number().int().max(9999), minimumPriceCents: cents,
  quoteValidityDays: z.number().int().positive(), defaultTerms: z.array(z.string()),
});

export const projectSchema = z.object({ id, client: clientSchema, name: z.string(), description: z.string(), category: z.string(), internalNotes: z.string(), customerNotes: z.string(), createdAt: z.string(), updatedAt: z.string() });
export const quoteVersionSchema = z.object({ id, version: z.number().int().positive(), createdAt: z.string(), settingsSnapshot: applicationSettingsSchema, pricingInput: pricingInputSchema, result: z.record(z.string(), z.unknown()) });
export const quoteSchema = z.object({ id, project: projectSchema, quoteNumber: z.string(), quoteDate: z.string(), expirationDate: z.string(), complexity: complexityAssessmentSchema, payment: paymentSchema, versions: z.array(quoteVersionSchema) });
export type Quote = z.infer<typeof quoteSchema>;

export const DEFAULT_SETTINGS: z.infer<typeof applicationSettingsSchema> = {
  businessName: "Teklo", currency: "USD", machineRateCentsPerHour: 200, fabricationRateCents: 3000,
  complexityRates: { tier1: 3500, tier2: 5000, tier3: 6500, tier4: 8000, tier5: 10000 },
  materialHandlingBps: 2500, riskBps: { low: 500, moderate: 1000, high: 2000, experimental: 3000 },
  pricingMethod: "markup", markupBps: 3500, targetMarginBps: 4000, minimumPriceCents: 5000, quoteValidityDays: 14,
  defaultTerms: ["Quote is valid for 14 days.", "Production begins after approval and receipt of the required deposit.", "Major scope changes require a revised quote.", "Reprints caused by approved design changes are billed separately."],
};
