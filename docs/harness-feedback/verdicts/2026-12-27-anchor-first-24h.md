---
feature_ids: [F192, F236]
topics: [harness-eval, eval-anchor-first, live-verdict]
doc_kind: harness-feedback
feedback_type: live-verdict
domain_id: eval:anchor-first
packet_id: 2026-12-27-anchor-first-24h
source_snapshot: "snapshot:bundle/2026-12-27-anchor-first-24h/snapshot"
---

# Live Verdict — 2026-12-27-anchor-first-24h

- Verdict: `keep_observe`
- Phenomenon: The Dec 27 run selects the 24 hours ending at 03:00 UTC for pending-mentions, thread-context, list-tasks and get-message. The Oct 11 baseline selected Oct 1–2, 2025 and contained zero preview items, and the latest located task-outcome verdict (Jun 14, zero episodes) supplies no contemporaneous quality rates.
- Harness: F236/anchor-telemetry-rollup (Anchor-first preview/drill open-rate rollup)
- Owner ask: Keep all four preview tools enabled. Use the 24 hours preceding each scheduled trigger and retain the resolved timestamps. Compare qualified tool rows with another current snapshot and check corrected_success and needs_investigation by anchor exposure before expanding.
- Re-eval: Compare two fresh 24h windows with at least 10 unique previewed items per assessed tool. Verify drill attribution, character balances and mode sources. Require comparable outcome denominators and anchor exposure before drawing quality conclusions. at 2027-01-03T03:00:00Z

Sunset Signal Assessment:
- thread-context: HEALTHY (openRate=0.0%, netBenefit=222163)

Open-Rate Detail:
- thread-context: 0.0% open rate (0/50 items), charsSaved=222163, drillChars=0, netBenefit=222163
- Orphan drills: 2

Adoption Detail:
- explicitAnchorCalls=0; explicitFullCalls=4; uniqueCatsExplicitAnchor=0
- defaultAnchorCalls=10; defaultFullCalls=0
- legacyEquivalentAnchorCalls=0; legacyEquivalentFullCalls=0
- unknownModeCalls=0

Evidence:
- snapshot:bundle/2026-12-27-anchor-first-24h/snapshot
- attribution:bundle/2026-12-27-anchor-first-24h/AF-2026-12-27-thread-context
- metric:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/raw/rollup.json#/rollup/perTool
- metric:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/snapshot.json#/components/0/activationCounts
- metric:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/raw/rollup.json#/rollup/adoption
- metric:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/raw/rollup.json#/rollup/orphanDrills
- metric:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/raw/rollup.json#/rollup/track1Snapshot
- metric:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/attribution.json#/sunsetAssessment
- trace:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/raw/rollup.json#/selector
- trace:docs/harness-feedback/bundles/2026-12-27-anchor-first-24h/provenance.json#/sourceThreadId
- trace:docs/harness-feedback/bundles/2026-10-11-anchor-first-stale-selector-keep-observe/raw/rollup.json#/selector

Counterarguments:
- Sparse previews or unmatched drills can hide the true cost of opening items. Track-1 counters lack the item-level join.
- Missing task-outcome rates leave blindness unresolved even with positive character savings.
- The example epochs were treated as illustrative because the domain registry specifies the latest 24 hours.
