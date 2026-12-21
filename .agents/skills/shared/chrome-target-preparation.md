# Brave target preparation

[Brave Connect](../brave-connect/SKILL.md) owns the extension connection and the temporary startup target. `manager-inspect` and `ui-inspect` prepare rendered inspection targets. The navigation rules apply to **all agents** throughout startup, inspection and cleanup.

## Navigation

Use only a fresh controlled tab created for the current pass. Never list, read, select, reuse, modify or close personal tabs, even on an allowed origin.

Before any navigation, including links, forms and new windows, resolve the destination against the current page. Require protocol `http:` and an exact parsed origin of **`http://localhost:3000`** or **`http://localhost:6006`**. Paths, queries and fragments are allowed. Never use prefix matching. Reject unknown destinations, other ports, host aliases, tunnels and all other origins before acting.

Check the resulting URL before interacting or collecting evidence. If an unexpected redirect or popup leaves the allowed origins, stop immediately, close only tabs created by this pass and return `Blocked`. Never follow an external destination to investigate it.

## Prepare one target

Start with the current worker’s Brave connection. The [startup check](../brave-connect/SKILL.md#startup) uses the Manager origin. For a rendered inspection, the target skill first calls [session mode](../brave-connect/SKILL.md#session) locally and uses its own origin.

1. Create a fresh tab with `browser.tabs.new()` and navigate to the exact origin. Verify the resulting URL before proceeding.
2. Acquire the tab’s CDP capability using `tab.capabilities.get("cdp")` and read its documentation. Send `Page.enable` and `Runtime.enable`. Wait for `document.readyState === "complete"`, verify the origin again and exclude redirects and error documents.
3. On setup failure close the new tab. On success keep the tab and CDP binding in the current session for the calling workflow. The caller closes its own tabs in `finally` at the end of the pass, including failures.

For any failure return the [shared blocker](powercoach-ui-contract.md#shared-blocker) with the failing step, target, reason and recovery condition. The host Delivery owns recovery. Never substitute the in-app browser, standalone automation, headless mode, source inspection or a DOM-only check.
