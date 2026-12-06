# Question routing

Use stable, increasing identifiers across the authoring session. Return the canonical artifact from [API Delivery](../../api-delivery/references/artifacts.md) and wait for the corresponding routed answer.

- **Product Questions (PQ)** go to the PM through Delivery. Ask about observable choices: which clients must continue working, whether omission uses a default, what a caller should learn when a resource is inaccessible, or when an older contract may be retired. Include the known contract and ask only for the missing decision. Group questions that share the same context.
- **Technical Question For api-dev (TQ)** requests technical advice through Delivery. Ask whether the installed generator can represent a proposed distinction, how an OpenAPI change affects generated arguments, or what observable compatibility combinations are feasible. Cite the operations and published evidence. A technical answer can establish capability or risk. Route any remaining product tradeoff as a PQ.
- **Spec Questions (SQ)** come from the independent QA pass. On PM acceptance, author only the accepted change and carry the SQ IDs into Specification Ready. A PM rejection leaves the approved spec in force and returns the pending verification to QA.

A failing observed endpoint with a clear expectation is a QA finding. A missing runtime prerequisite is a Blocked artifact. Keep these out of the product-question queue.
