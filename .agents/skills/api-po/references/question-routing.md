# Question routing

In delivery follow [shared question routing](../../shared/delivery.md#questions). Return the [API artifact](../../api-delivery/references/artifacts.md) with a stable, increasing ID and wait for the routed answer.

- **Product Questions (PQ)** cover observable choices such as which clients must continue working, whether omission uses a default, what a caller should learn when a resource is inaccessible, or when an older contract may be retired. Include the known contract and ask only for the missing decision. Group questions that share the same context.
- **Technical Question For api-dev (TQ)** covers feasibility. Ask whether the installed generator can represent a proposed distinction, how an OpenAPI change affects generated arguments, or what observable compatibility combinations are feasible. Cite the operations and published evidence. A technical answer can establish capability or risk. Route any remaining product tradeoff as a PQ.
- **Spec Questions (SQ)** accepted by the PM limit the amendment to that change. Preserve the SQ IDs in Specification Ready.

## Cross-scope capability

Reuse existing requests and delivered capabilities. In delivery, for a remaining gap outside API, write one standalone [Dependency Intent](../../shared/dependencies.md). Return only the JSON to Delivery for shared validation and PM review. Include useful usage context and preserve relevant supplied evidence and assets verbatim in `intent`. A technical question can clarify feasibility before requesting this work.

~~~json
{
  "kind": "Dependency Intent",
  "requester": "api",
  "provider": "db",
  "capability": "athlete-organization-membership",
  "intent": "Ensure each stored athlete belongs to an organization accessible to their coach, including after migration.",
  "acceptance": "An invalid coach and organization pairing is rejected and existing valid athletes survive migration."
}
~~~

This illustrates a persistence need. Check the existing provider contract before proposing a change. For an authorized query over an existing guarantee, keep the query in API. A requester can seek revisions through Delivery before or after a refusal. Approval of an incoming intent still requires a separate API spec decision.

A failing observed endpoint with a clear expectation is a QA finding. A missing runtime prerequisite is a Blocked artifact. Keep these out of the product-question queue.
