---
name: delivery
description: Start or resume a Powercoach delivery from a GitHub issue number. Host the checks, route the issue to Manager, API, DB or UI, coordinate dependencies and finish with one verified pull request.
---

# Powercoach Delivery

Use `$delivery <issue-number>`, for example `$delivery 42`. This is the only entry point for a new delivery. Advice, intent export, standalone inspection and ngrok stay outside this workflow.

## Start

1. Use the supplied number. Ask only if it is missing, invalid or ambiguous. Keep the private checkpoint separate from the [event journal](../shared/dependencies.md#journal-and-recovery).
2. Follow the [ordered environment checks](../shared/environment.md) once for the chain. As soon as `pnpm --silent issue:intent --delivery <id>` succeeds, set the current Codex thread title to the exact issue title. Then check the commit message and branch availability with `issue:checkout --check-title` before services. After service readiness and the isolated Brave probe, use `issue:checkout` to verify `main` and create the branch. Save each result as it succeeds. Stop on failure. Never replace an `issue:*` command with a manual operation.
3. Dispatch one isolated [area Delivery](../shared/delivery.md#area-handoff) with the original intent. Use only the validated `area` from `issue:intent --delivery`. For example, `feat(manager): gérer l’équipe` selects `$manager-delivery`.

| Area | Root coordinator |
| --- | --- |
| `manager` | [`$manager-delivery`](../manager-delivery/SKILL.md) |
| `api` | [`$api-delivery`](../api-delivery/SKILL.md) |
| `db` | [`$db-delivery`](../db-delivery/SKILL.md) |
| `ui` | [`$ui-delivery`](../ui-delivery/SKILL.md) |

## Coordinate

- Remain the host. The area controls its PO, technical adviser, TDD, Dev, Review and QA. Relay [questions and answers](../shared/delivery.md#questions) verbatim between Yann and the originating area. Preserve directed messages, decisions, pending steps and the active coordinator for each request.
- Be the sole writer of the [journal](../shared/dependencies.md). For a dependency, dispatch the provider named in the approved request regardless of the issue title. Keep `root` for the initial area and one `DEP-*` per supplier request, including nested work. Apply the [consumer resume rules](../shared/dependencies.md#supply-and-resume) on delivery or withdrawal.
- Coordinate [post-QA decisions](../shared/delivery.md#after-final-qa-go) for every area. Record approved versions before authorizing that coordinator to write its changeset. Record `deliver` or `complete` only after receiving its verified evidence.

## Host pull request

Start once the [root journal](../shared/dependencies.md#root-delivery) reaches `completed`. One commit and PR cover the root and all suppliers.

1. Recover the [startup checkpoint](../shared/environment.md#4-check-main-and-create-the-issue-branch). Verify the current branch, `origin` fetch and push targets and GitHub repository against the saved branch and repository. Stop on detached HEAD, `main` or a mismatch. Before the first commit, require HEAD at the recorded base and check both the index and worktree for unrelated files before staging.
2. From the repository root run `git add -A`. Check the staged diff against the reviewed root and supplier work. Verify every expected changeset against the recorded package levels. Stop before committing unrelated edits, secrets or private delivery evidence.
3. Run `pnpm issue:commit "$id" --expect-title "$title"` with the original issue number and exact saved title as separate arguments. If the title has changed, stop before committing and reconcile the issue with Yann. Keep the approved branch and staged work intact. Let all hooks run. Save the commit SHA and verify its sole parent is the recorded base, the subject matches the saved issue title when available, the commit contains the reviewed changes and the worktree has no remaining delivery edits.
4. Read the [verified commit body](../../../scripts/issue/commit.ts) with `pnpm --silent issue:commit --pr-body <id> <branch> <sha>`. Stop on failure. Use stdout verbatim as the entire PR body. It must contain exactly two lines, `Closes #<id>` followed by `From <branch>`. Never add a summary, test results, a signature, a template or any other text.
5. Ensure the recorded local branch still points to the saved SHA. Push it with `git push --set-upstream origin refs/heads/<branch>:refs/heads/<branch>` and verify that SHA on the remote. Never force-push or push to `main`.
6. Use the GitHub connector to find an open PR from that branch in the same repository into `main`. Reuse the matching PR or create one with the commit subject as title and the exact body from step 4. Read the PR back. Require the expected open state, base, head branch, SHA, title and exact body before reporting success. Save its URL and send the [final result](../shared/delivery.md#reporting-and-recovery) with the verified SHA and clickable PR link. Leave merging to Yann. Never close the issue manually, bump packages, publish or deploy as part of this procedure.

On failure, return `Blocked` with the failed step, completed actions and recovery condition.

## Resume

Restore the checkpoint and any recorded journal. Continue from the first unfinished step. For PR recovery, reconcile the local commit, remote branch and existing PR before repeating any write. Reuse verified results for the unchanged candidate. Never duplicate a commit or PR. Only [observed environment failures](../shared/environment.md#failure-and-recovery) justify repeating an affected check.

For an earlier area-hosted run, adopt its existing evidence, run name, approvals and branch. Only when that run never recorded a title and already has its branch, use the original `pnpm issue:commit <id>` form. Handle an old `Request: issue ID` as a pending host question outside local validators. Do not restart completed steps or rewrite saved exchanges. Recover missing evidence from its owner or report the precise blocker.
