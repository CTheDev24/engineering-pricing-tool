import { pricingInputSchema, type PricingInput } from "./schema";

const roundDivide = (numerator: number, denominator: number) => Math.round(numerator / denominator);
const applyBps = (amountCents: number, rateBps: number) => roundDivide(amountCents * rateBps, 10_000);
const laborCost = (items: PricingInput["engineeringLabor"]) => items.reduce((sum, item) => sum + Math.round(item.hours * item.hourlyRateCents), 0);
const itemCost = (item: PricingInput["costItems"][number]) => {
  const base = Math.round(item.quantity * item.unitCostCents);
  return base + applyBps(base, item.markupBps);
};

export type PricingResult = ReturnType<typeof calculatePricing>;
export function calculatePricing(raw: PricingInput) {
  const input = pricingInputSchema.parse(raw);
  if (input.spoolWeightGrams === 0 && (input.modelGramsPerUnit + input.supportGramsPerUnit + input.purgeGramsPerUnit + input.scrapGrams) > 0) throw new Error("Spool weight is required when material is used.");
  const baseGrams = (input.modelGramsPerUnit + input.supportGramsPerUnit + input.purgeGramsPerUnit) * input.quantity + input.scrapGrams;
  const billableMaterialGrams = baseGrams + (baseGrams * input.additionalWasteBps) / 10_000;
  const rawMaterialCostCents = input.spoolWeightGrams === 0 ? 0 : roundDivide(billableMaterialGrams * input.spoolPriceCents, input.spoolWeightGrams);
  const materialHandlingCents = applyBps(rawMaterialCostCents, input.materialHandlingBps);
  const machineCostCents = Math.round(input.printHoursPerUnit * input.quantity * input.machineRateCentsPerHour);
  const engineeringLaborCents = laborCost(input.engineeringLabor);
  const fabricationLaborCents = laborCost(input.fabricationLabor);
  const directItemsCents = input.costItems.filter((i) => i.category !== "overhead").reduce((s, i) => s + itemCost(i), 0);
  const itemOverheadCents = input.costItems.filter((i) => i.category === "overhead").reduce((s, i) => s + itemCost(i), 0);
  const directCostCents = rawMaterialCostCents + machineCostCents + engineeringLaborCents + fabricationLaborCents + directItemsCents;
  const riskEligibleSubtotalCents = rawMaterialCostCents + machineCostCents + engineeringLaborCents + fabricationLaborCents + directItemsCents;
  const riskAllowanceCents = applyBps(riskEligibleSubtotalCents, input.riskBps);
  const loadedInternalCostCents = directCostCents + materialHandlingCents + riskAllowanceCents + input.projectOverheadCents + itemOverheadCents;
  const baseRecommended = input.pricingMethod === "markup" ? loadedInternalCostCents + applyBps(loadedInternalCostCents, input.markupBps) : roundDivide(loadedInternalCostCents * 10_000, 10_000 - input.targetMarginBps);
  const recommendedPriceCents = baseRecommended + applyBps(baseRecommended, input.serviceSurchargeBps);
  const adjustedPriceCents = input.manualPriceCents ?? recommendedPriceCents;
  const finalQuotedPriceCents = Math.max(adjustedPriceCents, input.minimumPriceCents);
  const minimumChargeApplied = finalQuotedPriceCents === input.minimumPriceCents && adjustedPriceCents < input.minimumPriceCents;
  const depositRequiredCents = Math.min(finalQuotedPriceCents, input.depositType === "fixed" ? Math.round(input.depositValue * 100) : applyBps(finalQuotedPriceCents, Math.round(input.depositValue * 100)));
  const depositReceivedCents = Math.min(input.depositReceivedCents, finalQuotedPriceCents);
  return { billableMaterialGrams, rawMaterialCostCents, materialHandlingCents, machineCostCents, engineeringLaborCents, fabricationLaborCents, directItemsCents, directCostCents, riskEligibleSubtotalCents, riskAllowanceCents, loadedInternalCostCents, recommendedPriceCents, finalQuotedPriceCents, minimumChargeApplied, depositRequiredCents, depositReceivedCents, remainingBalanceCents: finalQuotedPriceCents - depositReceivedCents, estimatedMarginBps: finalQuotedPriceCents ? Math.round(((finalQuotedPriceCents - loadedInternalCostCents) * 10_000) / finalQuotedPriceCents) : 0, belowLoadedCost: finalQuotedPriceCents < loadedInternalCostCents };
}
