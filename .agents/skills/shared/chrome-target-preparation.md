# Brave target preparation

Use this procedure only through `manager-inspect` or `ui-inspect` after [environment preparation](environment.md). Prepare a new controlled tab in the user's **Brave** browser on the Mac. The name of the Chrome extension plugin identifies the bridge, not a requirement to install Google Chrome.

1. Locate and read the current `$chrome:control-chrome` instructions and follow their supported setup and tool availability rules. Resolve the active plugin root from the installed plugin. Never pin a cache path or treat files on disk as proof of a working session.
2. Use the installed plugin's supported selection rules to connect to Brave. A generic extension connection is usable only when permitted by the active plugin and the instance is identifiable as Brave. Read the complete browser documentation. If the required selector is unavailable or the browser is ambiguous, stop before navigation. Never assume that the first extension instance is Brave.
3. Create a fresh tab, navigate to the exact origin from the calling skill, then acquire its `cdp` capability. Read its documentation, enable `Page` and `Runtime`, and wait for `document.readyState === "complete"`. Verify the origin and exclude redirects and error documents. Use session-local bindings for the browser, tab and CDP client.
4. Hand the prepared target to the caller. Close a failed setup's tab in cleanup. On success the caller closes only its own tab at the end of the pass, including on failure.

For an unavailable capability or service return the [shared blocker](powercoach-ui-contract.md) with the failing step, target and recovery condition. Delivery owns recovery. Preserve the required browser, ports and visual evidence. Never substitute the in-app browser, standalone automation, headless mode, source inspection or a DOM-only check.
