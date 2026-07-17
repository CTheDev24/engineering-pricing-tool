import type { SavedDraft } from "@/storage/projects";

const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export async function exportQuotePdf(draft: SavedDraft) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF(); let y = 20;
  const line = (text: string, size = 10) => { doc.setFontSize(size); doc.text(text, 20, y); y += size * 0.55 + 3; };
  doc.setTextColor(22, 53, 66); line("TEKLO", 22); doc.setTextColor(20, 25, 29); line("Engineering & Additive Manufacturing Quote", 14);
  line(`Quote: ${draft.quoteNumber || "DRAFT"}`); line(`Date: ${new Date().toLocaleDateString()}`); line(`Valid for: 14 days`);
  y += 4; line(`Prepared for: ${draft.clientName || "Client"}${draft.company ? ` — ${draft.company}` : ""}`, 12); if (draft.email) line(draft.email);
  y += 4; line(draft.projectName || "Untitled project", 14); doc.setFontSize(10); const scope = doc.splitTextToSize(draft.description || "Scope to be confirmed.", 170); doc.text(scope, 20, y); y += scope.length * 6 + 5;
  line("Client pricing", 12); line(`Engineering and model preparation / additive manufacturing: ${dollars(draft.result.finalQuotedPriceCents)}`);
  line(`Total: ${dollars(draft.result.finalQuotedPriceCents)}`, 13); line(`Deposit required: ${dollars(draft.result.depositRequiredCents)}`); line(`Deposit received: ${dollars(draft.result.depositReceivedCents)}`); line(`Remaining balance: ${dollars(draft.result.remainingBalanceCents)}`);
  y += 5; line("Terms", 12); ["Quote is valid for 14 days.", "Production begins after approval and receipt of the required deposit.", "Major scope changes require a revised quote.", "Normal additive-manufacturing layer variation may be visible unless a finish is quoted."].forEach((term) => line(`• ${term}`));
  y += 10; line("Approval: __________________________    Date: ______________");
  doc.save(`${(draft.quoteNumber || "teklo-quote").replace(/[^a-z0-9-]/gi, "-")}.pdf`);
}
