# Brave target preparation

[Brave Connect](../brave-connect/SKILL.md) owns the extension connection and the temporary startup target. `manager-inspect` and `ui-inspect` prepare rendered inspection targets. The navigation rules apply to **all agents** throughout startup, inspection and cleanup.

## Navigation

Use only a fresh controlled tab created for the current pass. Never list, read, select, reuse, modify or close personal tabs, even on an allowed origin.

Before any navigation, including links, forms and new windows, resolve the destination against the current page. Require protocol `http:` and an exact parsed origin of **`http://localhost:3000`** or **`http://localhost:6006`**. Paths, queries and fragments are allowed. Never use prefix matching. Reject unknown destinations, other ports, host aliases, tunnels and all other origins before acting.

Check the resulting URL before interacting or collecting evidence. If an unexpected redirect or popup leaves the allowed origins, stop immediately, close only tabs created by this pass and return `Blocked`. Never follow an external destination to investigate it.

## Prepare one target

The [startup worker](../brave-connect/SKILL.md#startup) uses its existing Brave connection and the Manager origin.

For an inspection, `manager-inspect` and `ui-inspect` begin with [`$brave-connect` in session mode](../brave-connect/SKILL.md#session) in the current worker, even after a successful startup. This connection step requires no existing tab or CDP session. Use the origin specified by the inspection skill.

1. Once the local connection succeeds, create a fresh tab with `browser.tabs.new()` and navigate to the exact origin. Verify the resulting URL before proceeding.
2. Acquire the tab’s CDP capability using `tab.capabilities.get("cdp")` and read its documentation. Send `Page.enable` and `Runtime.enable`. Wait for `document.readyState === "complete"`, verify the origin again and exclude redirects and error documents.
3. On setup failure close the new tab. On success return the tab and enabled CDP binding to the caller in the same session. The caller owns inspection and any verdict. It closes its own tabs in `finally` at the end of the pass, including failures.

For any failure, including cleanup, return [`Blocked`](powercoach-ui-contract.md#shared-blocker) to the caller with the mode, failing step, target, reason and recovery condition. During delivery, relay the failure through the area to [`$delivery` for recovery](environment.md#failure-and-recovery). The startup worker reports directly to `$delivery`. Never substitute another browser surface, standalone automation, headless mode, source inspection or a DOM-only check.
