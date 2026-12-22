# Manager Test Policy

## Stack

Use the existing test stack in `apps/manager`:

- Vitest.
- `@testing-library/react`.
- `@testing-library/jest-dom`.
- Existing `test/setup.ts`.
- `createTestStore` and React Router's `MemoryRouter` where needed.

## Style

- Keep the package's import order.
- Put `vi.mock` calls directly after imports.
- Type mocked functions with `MockedFunction` when relevant.
- Use `describe(<export name>)`.
- Use nested `describe('when ...')` for shared setup.
- Scope typed `let` variables inside the relevant `describe` and override them in `beforeEach` or `afterEach`.
- Prefer `getByRole`, `getByLabelText`, and `getByText`.
- Use `getByTestId` only when the behavior cannot be observed through roles, labels, text, or visible state.
- Use jest-dom assertions for accessibility and user-visible states.

## Contracts

Test user behavior from the Manager spec, ticket and routed findings. Use supplier contracts only to exercise Manager integration. Exclude tests of provider behavior in isolation or scenarios inferred from implementation details.

Cover:

- routes and background routes;
- product workflow transitions;
- form validation;
- loading, empty, error, and success states named by the spec;
- RTK Query/store side effects when they are user-visible or product-critical;
- manager use of public `@powercoach/ui` contracts.

For client integration use the real store and public `@powercoach/data-react/rtk` exports. Observe requests at the fetch boundary and restore mocks and cache state. If a test would require private UI markup, an invented client field or another missing public capability, return `Blocked`.

## Result

Return:

```text
Test Ready
- Spec: <manager-workdir>/docs/specs/<Feature>.md
- Test: <manager-workdir>/<path>/<Feature>.test.tsx
- Contracts: <brief user-facing contracts covered>
- Addresses: <none or CR-*/QA-*/SQ-* IDs>
- Untestable findings:
  - <none or concise list>
```

Follow the [Manager rules for control fields, assets and tickets](../../shared/powercoach-manager-contract.md#global-delivery-rules).
