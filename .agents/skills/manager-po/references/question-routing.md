# Question Routing

Your job is to be precise. If the PM/user's prompt is not precise, ask questions.

Do not invent unresolved product or technical decisions. Route them.

Do not infer behaviors, even tiny ones, from missing or insufficient inputs.

## Product Questions

Ask the PM/user when the answer changes product behavior, copy, routes, states, permissions, data meaning, workflow order, validation, empty/error/loading behavior, accessibility expectations beyond imported UI defaults, or whether a useful observation should become spec.

Number questions with stable `PQ-###` IDs.

## Technical Questions

Return `Technical Question For manager-dev` when a manager architecture or feasibility question needs implementation expertise before the spec can be written.

Group related technical questions for the same feature in one artifact. Do not contact `manager-dev`; Delivery routes it.

## Dependencies

When an approved user need requires a capability owned by another scope, identify the public gap first. Use the [shared protocol](../../shared/dependencies.md) with requester `manager`.

- For `design-system`, use `$powercoach-ui` to check the required public component, prop, interaction, token, motion or documented example. Preserve any PM-specified animation engine. Never select one for the PM.
- For `api`, use `Technical Question For manager-dev` to check the existing public operation, fields, errors and generated client. Ask for the missing observable API behavior. Leave storage requirements and further dependencies to API.

Draft one PM-ready proposal per distinct need. Describe the affected Manager workflow, what the consumer needs and how to verify it. Keep supplier implementation choices open. Return the standalone object to Delivery. Incorporate feedback and return a revised proposal until the PM approves or refuses. If refused, reassess the affected requirement with the PM before changing scope.
