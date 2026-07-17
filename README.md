# Teklo Engineering Pricing Tool

A local-first engineering and additive-manufacturing quote calculator. Phase 1 provides manual project costing, transparent pricing formulas, browser-local drafts, sample ship-hull scenarios, and client-safe PDF quote export.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. No account, external service, environment variable, or API key is required. Drafts are saved to this browser's local storage; clearing site data removes them.

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
```

## Pricing model

Currency is calculated in integer cents and percentage rates in basis points. The engine separately reports direct cost, loaded internal cost, recommended selling price, and final quote. Risk applies to the displayed eligible production subtotal. Material burden and project overhead are then added to loaded cost. Recommended pricing supports either markup on loaded cost or target gross margin. The configurable $50 minimum is applied last unless a higher manual or recommended price controls.

Saved drafts snapshot their complete pricing input and result. PDF output is intentionally customer-facing and omits internal hourly rates, material burden, risk multipliers, cost, markup, and margin.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for module boundaries.

## Phase 1 scope and limitations

Included: manual calculator, complexity tiers, material/machine/labor costing, risk, markup or margin, priority surcharge, deposits, local persistence, three seed draft scenarios, PDF export, and formula tests.

Deferred: STL/3MF upload, 3D viewing, geometry analysis, automatic complexity recommendations, IndexedDB migration, editable global settings UI, client database, and full quote-version workflows. Unknown seed-project print hours, weights, labor, and final prices are deliberately left at zero.
