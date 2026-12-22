# Animation inspection in Brave

Import the [helper](../scripts/chrome-animation-inspection.mjs) as `animationInspection`. Bind `tab` and `cdp` to the prepared pair for the requested target, either `managerTab` and `managerCdp` or `storybookTab` and `storybookCdp`. Pass both bindings so the helper reuses the enabled session.

## Motion

Reset before each pass. Before capture, discovery and live replay, the helper waits for a render and for running finite transitions under the root to settle within `timeoutMs`. For a requested interruption or reversal, pass `allowInterruption: true` to all three calls. This skips the wait. An effect already present must still restart or reverse to count as a new motion.

Let discovery scan `element.getAnimations({ subtree: true })` for the full window. Select all positive-duration finite candidates belonging to the requested motion. Preserve the five required positions when sampling extra checkpoints.

```js
var prepared

try {
  prepared = await animationInspection.prepareAnimationInspectionTarget(tab, {
    cdp,
    rootSelector,
    width: viewportWidth,
    height: viewportHeight
  })

  await reset()
  var pre = await animationInspection.captureAnimationPreFrame(prepared, { outDir })

  await reset()
  var discovery = await animationInspection.discoverAnimationInspection(prepared, {
    trigger
  })

  // Inspect discovery.candidates and select all matching signatures.
  var candidateSignatures = selectedCandidates.map((candidate) => candidate.signature)

  var timeline = await animationInspection.captureAnimationInspectionTimeline(prepared, {
    outDir,
    candidateSignatures
  })

  var live = await animationInspection.measureLiveAnimationInspection(prepared, {
    reset,
    trigger,
    candidateSignatures
  })

  animationInspection.assertAnimationInspectionReady({
    discovery,
    timeline,
    live
  })

  // Inspect all screenshots before writing factual observations.
  var report = animationInspection.createAnimationInspectionReportData({
    prepared,
    pre,
    discovery,
    timeline,
    live,
    target: rootSelector,
    trigger: triggerDescription,
    observations,
    limitations
  })

  await animationInspection.writeAnimationInspectionReport({ outDir, report })
} finally {
  if (prepared) {
    await animationInspection.cleanupAnimationInspection(prepared)
  }
}
```

Timeline positions sample progress. The helper verifies the root, target and actual animation time before each screenshot. Keep the root stable throughout collection. A live target must remain under that root until its own effect finishes. Live elapsed
time is measured from the armed trigger to browser completion and includes
trigger-command latency. Report absent, cancelled, timed-out, non-seekable, or
unmatched requested animations through the shared blocker. Never infer timing.
An infinite animation blocks only when it belongs to the requested motion and
has no finite candidate that can satisfy the inspection. Unrelated infinite
animations remain explicit limitations. Zero-duration effects are recorded separately and cannot supply the five positions.

## Expected absence of motion

Use only when the caller identifies a scenario that should settle without motion. Prepare the same CDP target and retain the `finally` cleanup above. Choose a stable root containing the whole interaction and an observation window long enough to sample after the trigger returns. Verify any requested reduced-motion setting with `matchMedia("(prefers-reduced-motion: reduce)")` in the target. Supply `readState` returning a nonempty string from a rendered control or public probe, including relevant lifecycle events.

```js
await reset()
const evidence = await animationInspection.captureNoMotionEvidence(prepared, {
  outDir, trigger, readState
})
```

Watch the transition. Verify that the trigger ran and inspect `00-pre.png` and `01-post.png`. Record the URL, viewport, preference, trigger, both images and state readings, callback order when relevant, and the observed transition in `report.md`. Include the `candidates`, `zeroDuration` and `infinite` lists from `evidence.discovery`, with delays and any sampling limits. The helper leaves motion running so unexpected effects remain observable.

An empty sample alone cannot prove immediate settlement. If the trigger or required outcome cannot be observed, return `Blocked`. Report an observed mismatch factually to the caller. Never infer zero elapsed time from a zero active duration.

## Visual evidence

When the caller asks for surface, border, outline, clipping, or theme evidence,
record visible screenshot facts as observations. Computed rectangles and layout
deltas only prove geometry; they do not prove that a revealed surface visually
covers a border or excludes an outline.
