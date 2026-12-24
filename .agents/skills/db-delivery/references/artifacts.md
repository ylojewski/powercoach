# DB role exchanges

Use the [repository toolchain](../../shared/delivery.md#toolchain) from the root. Keep the complete request and unmodified role response in private JSON files outside the checkout. The request has `role`, `mode` and `inputs` (an array of full artifacts). Optional `assets` lists original PM paths in order. Workers inspect these and include the same `assets` in the result. A result is one object with `kind` and the fields below. Preserve stable IDs and original evidence throughout corrections. A dependency proposal follows the separate [shared procedure](../../shared/dependencies.md) before any dispatch to a supplier.

| Role and mode | Skill | Inputs | Allowed result |
|---|---|---|---|
| db-po · authoring | [db-po](../../db-po/SKILL.md) | PM Intent, plus the active question and answer pairs | Product Questions, Technical Question, Specification Ready after explicit spec approval |
| db-dev-advice · technical-advice | [db-dev](../../db-dev/SKILL.md) | Technical Question | Technical Specification Advice |
| db-tdd · test | [db-tdd](../../db-tdd/SKILL.md) | Specification Ready, or latest Test Ready with Review Ko, QA Ko or Test Feedback and any Feedback Ruling | Test Ready |
| db-dev · implementation | [db-dev](../../db-dev/SKILL.md) | Test Ready | Implementation Ready or Test Feedback |
| db-review · source-review | [db-review](../../db-review/SKILL.md) | Test Ready and Implementation Ready, or Test Ready and disputed Test Feedback | Review Go or Review Ko, or Feedback Ruling for arbitration |
| db-qa · qa | [db-qa](../../db-qa/SKILL.md) | Implementation Ready and Review Go | QA Go, QA Ko or Spec Questions |

Any worker can return `Blocked` with `reason` and `resume`. Keep the pending stage. Supply applicable Review Ko and QA Ko reports to implementation and review, QA Ko to QA on correction, and pair Spec Questions with PM Decision when resuming QA. Retain earlier exchanges as supporting history for the authorized roles, including the latest outcome of each TF. Keep QA independent from source and test assertions. Qualify linked tickets and correction IDs by spec path.

## Approval

~~~json
{"role":"db-po","mode":"authoring","inputs":[{"kind":"PM Intent","text":"Keep existing assignments during the upgrade."}]}
~~~

PM Intent holds the verbatim text. Product Questions, PM Answers, Technical Question and Technical Specification Advice use `id` (`PQ-001` or `TQ-001`) and `text` containing the full context and question or answer. Spec Questions and their PM Decision use `SQ-001` and `text`. Include an active pair once in inputs. Retain all earlier exchanges in Delivery history. Record the source of each decision. A final Product Questions result includes the bounded specification proposal in `text` and its intended `proposal` ticket. Its matching PM Answers adds `approved: true` only after the actual explicit go on that revision. Every change of scope needs a matching approval.

~~~json
{
  "kind": "Specification Ready",
  "approval": "Go for this revision.",
  "ticket": {
    "spec": "packages/db/docs/specifications/membership.md",
    "id": "SR-002",
    "from": 1,
    "to": 2,
    "reason": "Preserve assignments.",
    "scope": "Keep each original pair during the upgrade. Lines 14-18.",
    "nonScope": "HTTP visibility"
  }
}
~~~

The example illustrates shape only. Use the same approved ticket object in `proposal` and `ticket`. Copy the PM answer text into `approval`. Start at `from: 0` and `to: 1` for a new file. Match the spec-local ID to the new revision from `SR-001` through `SR-999`. Record the approved behavior and resulting line references in `scope`. Validate the file with `node .agents/skills/db-po/scripts/spec/validate.ts <spec-path>`. Check its actual date, revision, line references and PM decision. Code cannot determine whether text expresses consent.

## Ticketed results

Each artifact below includes the matching `ticket`. Keep earlier validated exchanges and integrity receipts as read-only evidence outside `inputs`. In particular, give source review the full feedback history separately. An active Test Feedback inside Review inputs selects arbitration.

### Questions and amendments

Record a PM Decision with the original SQ ID, verbatim `text` and boolean `accepted` once the decision is clear. A refusal resumes QA with the original question, decision and unchanged ticket. For acceptance, route the pair and any pending QA Ko to the PO. Preserve the originals against Delivery's saved records. Only the next revision of that same spec can be proposed. Obtain separate PM approval through Product Questions and PM Answers.

After approval, include the SQ ID and open QA IDs in Specification Ready. Supply the original findings as evidence to TDD, Dev and Review outside the current revision's inputs. For the first QA pass after amendment, include the original Spec Questions, PM Decision and any pending QA Ko in `inputs` alongside the new Implementation Ready and Review Go. Only the question and its QA Ko can carry the exact predecessor ticket. QA verifies each retained observation against the new spec. Subsequent findings use the new ticket.

### Corrections

Use `addresses` as an array of distinct correction IDs. Omit an empty array. Preserve full findings with their original IDs. Changing the requested correction alone leaves the observation and its ID intact.

- Test Ready inherits the IDs in Specification Ready or the previous Test Ready and adds all supplied QA IDs and the CR items assigned to TDD. Project only TDD-owned CR items to this worker. Retain the report context during a Test Feedback interruption.
- Implementation Ready copies those IDs and adds the CR items assigned to Dev. Send both ready results and full current reports to Review. A production-only correction can reuse the previous tests.
- Review Go and QA Go copy the exact Implementation Ready IDs. Each pending QA finding must have been addressed by both TDD and Dev. TF decisions stay separate from correction IDs.

| Kind | Additional fields |
|---|---|
| Test Ready | `tests` array of DB-owned test/support paths including an executable suite, `contracts` array of UC/EX IDs, `impact` with changed and retained coverage, `evidence` starting with `Red:` or justified `Green:` and the actual command and observation. Only a matching TF may introduce or revise `feedbackId`, `decision` (`corrected` or `keep`) and `reason`. A `keep` decision preserves the exact test list, including after arbitration. |
| Implementation Ready | Exact `tests` from Test Ready, one primary production `target` path and `evidence` covering all changes and checks. |
| Test Feedback | `id` (TF), `file`, `rule`, `reproduction`, `correction`. One issue per interruption. A ruling returns to TDD with its previous Test Ready decision on the same TF. |
| Feedback Ruling | Same TF `id`, `decision` (`correct` or `keep`) and `reason`. |
| Review Go | Same `target` and review `evidence`. |
| Review Ko | Nonempty `findings` array with `id` (CR), `file` (repo-relative file:line), `owner` (`db-tdd` or `db-dev`), `rule`, `observed` and `correction`. |
| QA Go | `evidence` with observed results and the retained matrix location. |
| QA Ko | Nonempty `findings` array with `id` (QA), `expected`, `observed`, `evidence` and `correction`. |
| Spec Questions | `id` (SQ) and `text` with the observation and decision needed. |

## Run the checks

Set `request` and `result` to private file paths. Use a new snapshot path outside the checkout for each writer dispatch. Keep it private to Delivery and reuse it at receipt, including an interruption.

~~~sh
validator=.agents/skills/db-delivery/scripts/artifact/validate.ts
snapshot="$(mktemp -d)/before.json"
node "$validator" dispatch "$request" "$snapshot"
node "$validator" receive "$request" "$result" "$snapshot"
~~~

Omit the snapshot argument for other roles. Verify the same exact request and receipt. A PO returning a standalone dependency proposal uses the shared intent check instead of the local receipt command. Validate the resumed local exchange normally.

For generic TDD changes authorized by a `packages/db/docs/specifications/transverse/` ticket, list only approved repo-relative paths in `grants`. This includes all TypeBox suites and test support across the package, including new files. Report all changed grants in Test Ready. A domain ticket cites unchanged generic suites in `impact`. Apply the [TypeBox test boundaries](../../shared/powercoach-db-contract.md#typebox-test-boundaries) independently of the grants. Keep all other owners' tests protected.

Validate all exchanges against the actual candidate, including PM authority, source ownership, completeness of corrections and evidence.
