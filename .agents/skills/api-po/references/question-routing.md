# Question routing

Use stable, increasing identifiers across the authoring session. For local questions return the canonical artifact from [API Delivery](../../api-delivery/references/artifacts.md) and wait for the corresponding routed answer.

- **Product Questions (PQ)** go to the PM through Delivery. Ask about observable choices: which clients must continue working, whether omission uses a default, what a caller should learn when a resource is inaccessible, or when an older contract may be retired. Include the known contract and ask only for the missing decision. Group questions that share the same context.
- **Technical Question For api-dev (TQ)** requests technical advice through Delivery. Ask whether the installed generator can represent a proposed distinction, how an OpenAPI change affects generated arguments, or what observable compatibility combinations are feasible. Cite the operations and published evidence. A technical answer can establish capability or risk. Route any remaining product tradeoff as a PQ.
- **Spec Questions (SQ)** come from the independent QA pass. On PM acceptance, author only the accepted change and carry the SQ IDs into Specification Ready. A PM rejection leaves the approved spec in force and returns the pending verification to QA.

## Cross-scope capability

Reuse existing requests and delivered capabilities. For a remaining gap outside API, have `api-po` write one standalone [Dependency Intent](../../shared/dependencies.md). Return only the JSON to Delivery for shared validation and PM review. Include useful usage context and preserve relevant supplied evidence and assets verbatim in `intent`. A technical question can clarify feasibility before requesting this work.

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

This illustrates a persistence need. Check the existing provider contract before proposing a change. For an authorized query over an existing guarantee, keep the query in API. A requester can seek revisions to the intent through Delivery before or after a refusal. The provider PO must still get approval on the proposed spec before writing it.

A failing observed endpoint with a clear expectation is a QA finding. A missing runtime prerequisite is a Blocked artifact. Keep these out of the product-question queue.
