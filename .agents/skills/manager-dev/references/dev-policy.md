# Manager Dev Policy

## Architecture

Apply the [folder roles](../../shared/powercoach-manager-contract.md#folder-roles), [architecture](../../shared/powercoach-manager-contract.md#architecture) and [public consumer boundaries](../../shared/powercoach-manager-contract.md#api-consumption). Share utilities across features only when at least two domains need them. Keep route truth in the URL. Mirror only a derived bridge required by existing architecture.

In technical advice, distinguish an unavailable build from a missing public capability. Cite the operation or export. Identify missing UI or API capabilities in the advice.

## Code Style

- Use existing manager patterns before introducing abstractions.
- Keep imports first.
- Define types/interfaces only for exported inputs/outputs or meaningful local state.
- Use constants only when a value is reused or improves a named contract.
- Prefer straightforward React components and hooks over indirection.
- Avoid isolated helper functions inside components unless they are event handlers or necessary for readability.
- If a util is used by at least two places, place it in the relevant `utils` folder.

## Checks

In implementation mode, run the [Manager checks](../../shared/powercoach-manager-contract.md#checks). Keep unrelated existing failures outside implementation scope. Report them separately to Delivery for the final summary. If they prevent verification, return `Blocked`.

## Result

Return:

```text
Implementation Ready
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- Test: <manager-workdir>/<path>/<Feature>.test.tsx
- Target: <manager-workdir>/<implemented path or module>
- Addresses: <none or CR-*/QA-*/SQ-* IDs>
```

Follow the [Manager rules for control fields, assets and tickets](../../shared/powercoach-manager-contract.md#global-delivery-rules).
