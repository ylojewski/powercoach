# Question Routing

Use the [Manager result formats](spec-authoring-policy.md#authoring-results). Never infer a product decision from missing information or technical evidence. Routing below applies in delivery. For direct authoring use the [standalone return path](../../shared/delivery.md#questions).

## Product Questions

Return `Product Questions` with stable `PQ-###` IDs to Manager Delivery for decisions about product behavior, copy, routes, states, permissions, data meaning, workflow order, validation, empty/error/loading behavior, accessibility expectations beyond imported UI defaults, or whether a useful observation should become spec.

## Technical Questions

Return `Technical Question For manager-dev` when a manager architecture or feasibility question needs implementation expertise before the spec can be written.

Group related technical questions for the same feature under one `TQ-###` in a single artifact. Manager Delivery routes it to the adviser.

## Dependencies

For incoming requests, translate the approved need and acceptance into Manager behavior. Keep the requester's context only where it explains the user outcome. Leave decisions owned by other areas with them.

For outgoing needs, reuse existing requests and delivered capabilities. Identify any remaining public gap under the [shared protocol](../../shared/dependencies.md) with requester `manager`.

- For `ui`, use `$manager-stack` to check the required public component, prop, interaction, token, motion or documented example. Preserve any PM-specified animation engine. Never select one for the PM.
- For `api`, send `Technical Question For manager-dev` only if an unresolved technical question about the public operation or generated client affects the proposal. Ask for the missing observable API behavior. Leave storage requirements and further dependencies to API.

Draft one PM-ready proposal per distinct need. Describe the missing capability and observable outcome. Include workflow context when it helps. Keep supplier implementation choices open. Return the standalone object to Delivery. Incorporate feedback and return a revised proposal until the PM approves or refuses. If refused, reassess the affected requirement with the PM before changing scope.
