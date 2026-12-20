# Brave target preparation

Only `manager-inspect` and `ui-inspect` prepare targets on the Mac. The navigation rules apply to **all agents** throughout startup, inspection and cleanup.

## Navigation

Use only a fresh controlled tab created for the current pass. Never list, read, select, reuse, modify or close personal tabs, even on an allowed origin.

Before any navigation, including links, forms and new windows, resolve the destination against the current page. Require protocol `http:` and an exact parsed origin of **`http://localhost:3000`** or **`http://localhost:6006`**. Paths, queries and fragments are allowed. Never use prefix matching. Reject unknown destinations, other ports, host aliases, tunnels and all other origins before acting.

Check the resulting URL before interacting or collecting evidence. If an unexpected redirect or popup leaves the allowed origins, stop immediately, close only tabs created by this pass and return `Blocked`. Never follow an external destination to investigate it.

## Prepare one target

1. Follow the active `$chrome:control-chrome` setup and tool rules. Resolve the installed plugin root dynamically. In the worker's own session select the exact Brave family with `const browser = await agent.browsers.get("brave")` and immediately read the complete `browser.documentation()`. Reuse an existing verified Brave binding in that session. Never substitute a generic extension, default browser or another family.
2. Create one new tab and navigate to the calling skill's exact origin. Acquire the tab's `cdp` capability and read its documentation. Send `Page.enable` and `Runtime.enable`. Wait for `document.readyState === "complete"`, verify the expected origin and exclude redirects and error documents. Clean up the tab on every setup failure.

## Startup CDP check

Only the isolated `manager-inspect` worker dispatched by the host in [step 2](environment.md) runs this check. Prepare one temporary Manager target at `http://localhost:3000` as above. Send `Runtime.evaluate` with `expression: "6 * 7"` and `returnByValue: true`. Require a numeric result of `42` with no exception. An advertised capability or successful browser selection alone is insufficient.

Close the temporary tab in `finally` on success or failure. Report the verified origin, returned value and successful closure to the host, then stop. A failed command, unexpected result or failed cleanup blocks startup. Do not collect QA evidence or issue a verdict.

## Rendered inspection

Prepare only the requested target in the inspecting worker's session. Skip the startup probe. Hand the prepared tab and CDP binding to the caller, who closes its own tabs in `finally` at the end of the pass.

For any failure return the [shared blocker](powercoach-ui-contract.md#shared-blocker) with the failing step, target, reason and recovery condition. The host Delivery owns recovery. Never substitute the in-app browser, standalone automation, headless mode, source inspection or a DOM-only check.
