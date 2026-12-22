# Manager Review Policy

## Focus

Review Manager integration against public contracts. Flag tests or code that depend on supplier internals.

- approved spec violations;
- tests that do not cover the spec or overreach beyond it;
- implementation behavior regressions;
- route, store, and module-boundary mistakes;
- UI hacks or copied `@powercoach/ui` internals;
- private Data imports, hand-written replacements for `@powercoach/data-react/rtk` or calls that bypass the generated contract;
- coding-style violations likely to keep repeating;
- missing checks or relevant failing checks.

Do not raise new product behavior as a code-review finding. If a useful behavior is outside the spec, it belongs to QA as `Spec Questions`.

## UI Consumer Checklist

Apply [Manager UI consumption](../../shared/powercoach-manager-contract.md#ui-consumption) and the [public evidence rules](../../manager-stack/references/public-contract.md). Identify the blocked consumer scenario for each workaround or private protocol.

## Findings

Owners:

- `manager-tdd` for public test contract issues.
- `manager-dev` for implementation, source, architecture, or internal test issues.

Return:

```text
Review Ko
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- Target: <manager-workdir>/<target>
- CR-001
  - Owner: manager-tdd | manager-dev
  - File: <manager-workdir>/<path>:<line>
  - Rule: <spec, architecture, UI consumer, code style, or test rule>
  - Observed: <factual issue>
  - Required correction: <required correction>
```

or:

```text
Review Go
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- Target: <manager-workdir>/<target>
```

Follow the [Manager rules for control fields, assets and tickets](../../shared/powercoach-manager-contract.md#global-delivery-rules).
