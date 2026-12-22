---
name: ui-inspect-animation
description: Capture animation screenshots, timing, computed styles, clipping and layout movement on a prepared Manager or Storybook tab in Brave via CDP.
---

# Inspect Animation

Observe motion without reading product specs or deciding correctness.

## Input

Require the target, URL or story, root selector, reset and trigger actions,
caller-owned output directory, and viewport when the contract is
viewport-dependent.

Use only the Brave tab and CDP bindings prepared by `$manager-inspect` for Manager or `$ui-inspect` for Storybook. Follow the [navigation rules](../shared/chrome-target-preparation.md#navigation) during resets and triggers. Never open a separate tab or repeat the startup check.

## Workflow

Use the [inspection helper](scripts/chrome-animation-inspection.mjs) on the prepared target. The caller specifies the expected behavior before capture.

- [Motion](references/chrome-animation-inspection.md#motion) is the default. Capture `00-pre.png` and all five positions (0%, 25%, 50%, 75%, 100%). Measure the same signatures live through their `finished` promises, including sequential animations. Require the readiness assertion to pass.
- [No motion](references/chrome-animation-inspection.md#expected-absence-of-motion) requires an explicit request. Capture the trigger, observable change, before and after screenshots and any exposed motion. Never choose this path because discovery failed.

Inspect every screenshot. Record visible facts, including any requested coverage or clipping. Always clean up inspection state. The caller closes the tab when its pass ends.

If required evidence is unavailable or cleanup fails, return [`Blocked`](../shared/powercoach-ui-contract.md#shared-blocker) through the [shared failure procedure](../shared/chrome-target-preparation.md#prepare-one-target).

## Output

```text
Animation Inspection Ready
- Target: <manager | storybook>
- URL: <URL>
- Report: <path to report.md>
- Candidates: <selected stable signatures or none observed>
- Observations: <concise factual list>
- Limitations: <none or list>
```

Do not emit `PASS`, `FAIL`, `go`, or `ko`.
