import type { ComplexityTier, PricingInput } from "@/domain/schema";
import type { PricingResult } from "@/domain/pricing";

export type SavedDraft = { id: string; updatedAt: string; clientName: string; company: string; email: string; projectName: string; description: string; quoteNumber: string; tier: ComplexityTier; pricingInput: PricingInput; result: PricingResult };
const KEY = "teklo.phase1.projects.v1";

export function listDrafts(): SavedDraft[] { if (typeof window === "undefined") return []; try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as SavedDraft[]; } catch { return []; } }
export function saveDraft(draft: SavedDraft) { const drafts = listDrafts(); const next = [draft, ...drafts.filter((item) => item.id !== draft.id)]; localStorage.setItem(KEY, JSON.stringify(next)); }
export function deleteDraft(id: string) { localStorage.setItem(KEY, JSON.stringify(listDrafts().filter((item) => item.id !== id))); }
