# Phase 1 architecture

Teklo is a local-first Next.js application. Phase 1 has no backend, accounts, paid services, or API keys.

## Boundaries

- `src/domain`: typed Zod entities, defaults, and pure pricing calculations. Money is integer cents and rates are basis points.
- `src/storage`: versioned browser persistence behind an adapter so IndexedDB or SQLite can replace localStorage later.
- `src/components`: client-side calculator workflow and visible commercial decisions.
- `src/pdf`: customer-facing PDF rendering from an immutable quote snapshot; internal rates, costs, risk, and margin are excluded.
- `src/app`: Next.js shell and styling.

Saved quotes contain their inputs, settings snapshot, and calculated result. Later settings changes cannot alter historical quotes. STL/3MF upload, geometry analysis, model viewing, and automatic complexity recommendations are explicitly deferred to Phases 2 and 3.
