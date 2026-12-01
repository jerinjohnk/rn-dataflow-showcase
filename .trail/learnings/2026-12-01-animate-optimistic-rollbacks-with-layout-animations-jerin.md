---
title: "Animate optimistic rollbacks with layout animations on a wrapper view, and every list showing pending writes must merge them"
author: Jerin
date: 2026-12-01
cost: { minutes: 4, tokens: 170504 }
id: l-882b838e
scope: repo
status: active
src: agent
touches:
  - src/components/product/review-item.tsx
  - src/features/product/use-review-list.ts
  - src/features/scenarios/catalog.ts
---

## Decided
- A rolled-back optimistic item should fade out and let its siblings slide into the gap (exiting + LinearTransition layout). An instant removal reads as a glitch and makes optimistic UI feel worse than a spinner.
- Pending → sent is a style change, not a remount: keep the item's key the same for the optimistic copy and the server copy (reviewerName + date), and fade opacity with a Reanimated 4 CSS transition.
- Every screen that renders pending writes must read the useMutationState-merged list, previews included. The product page preview read product.reviews directly, so its 20 s polling could hide a pending review.

## Watch out
- With opacity (or another style) and a layout animation on the same Animated.View, Reanimated warns "Property opacity ... may be overwritten by a layout animation" and it does overwrite it. Put entering/exiting/layout on an outer Animated.View and your own animated styles on an inner one.
- The Lab scenario snippets are hand-written strings. They had drifted to the snapshot/restore rollback the app deliberately avoids. Update them when the real code changes.

In the code: src/components/product/review-item.tsx, src/features/product/use-review-list.ts (returns total), src/app/product/[id]/index.tsx, src/features/scenarios/catalog.ts.
