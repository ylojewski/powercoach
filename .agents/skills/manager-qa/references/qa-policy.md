# Manager QA Policy

## Entry

Require complete `Implementation Ready`, complete `Review Go`, and active `Spec Revision Ticket`.

Open `http://localhost:3000` through `$manager-inspect`. Close the prepared Brave tab in `finally`, including on a failed or blocked pass.

## Method

Use only the approved Manager spec, active ticket, required QA inputs and public references. Verify every applicable Manager outcome, including integration with API and UI. On correction, repeat affected checks and complete any pending ones. Exclude separate supplier checks.

- Entry points and routes
- Examples `EX-*` and use cases `UC-*`
- Loading, empty, error, success, disabled and unavailable states named by the spec
- Drawer and background-route behavior
- How Manager presents data and responds to public API outcomes
- How Manager composes public `@powercoach/ui` components
- Visual assets supplied by the PM/user

Inspect visually and interact as a user. Use DOM probes only to support visible observations with factual state or event evidence.

## Verdicts

Return `QA Ko` only when approved spec behavior is missing, wrong, or slopped in the running manager.

Return `Spec Questions` when the observation is outside the approved spec but may be useful enough for the PM/user to decide whether the spec should change.

Return `QA Go` only when every relevant approved example and use case passes.

## Results

```text
QA Ko
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- QA-001
  - Contract: <spec item, UC, or EX>
  - Expected: <approved behavior>
  - Observed: <factual rendered behavior>
  - Evidence: <artifact path or visual observation>
  - Required correction: <correction required>

Spec Revision Ticket
...
```

```text
Spec Questions
- SQ-001
  - Spec: <manager-workdir>/docs/specs/<Feature>.md
  - Context: <out-of-spec observation>
  - Question: <PM question>

Spec Revision Ticket
...
```

```text
QA Go
- Spec: <manager-workdir>/docs/specs/<Feature>.md

Spec Revision Ticket
...
```

Do not include backticks in delivery artifacts.
