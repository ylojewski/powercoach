# Brave target preparation

Use this procedure only through `manager-inspect` or `ui-inspect` on the Mac. The extension plugin's name identifies the bridge. The required browser is **Brave**.

## Connection check

1. Locate and read the current `$chrome:control-chrome` instructions and follow their supported setup and tool availability rules. Resolve the active plugin root from the installed plugin. Never pin a cache path or treat files on disk as proof of a working session.
2. Connect to Brave using only selection methods supported for an explicit browser request by the active plugin. Read the complete browser documentation. If Brave cannot be selected and identified unambiguously, immediately return `Blocked`. Never assume that the first extension instance is Brave or substitute a generic selector when the explicit selector is unavailable.
3. During [root environment preparation](environment.md), report the successful connection to the root and **stop here**. Do not open a tab, inspect the product or issue a QA verdict. Browser bindings remain local to the session.

## Rendered inspection

For actual inspection, use the connection in the inspecting worker's session. Create a fresh tab, navigate to the exact origin from the calling skill, then acquire its `cdp` capability. Read its documentation, enable `Page` and `Runtime`, and wait for `document.readyState === "complete"`. Verify the origin and exclude redirects and error documents.

Hand the prepared target to the caller. Close a failed setup's tab in cleanup. On success the caller closes only its own tab at the end of the pass, including on failure.

For an unavailable capability or service return the [shared blocker](powercoach-ui-contract.md) with the failing step, target and recovery condition. Delivery owns recovery. Preserve the required browser, ports and visual evidence. Never substitute the in-app browser, standalone automation, headless mode, source inspection or a DOM-only check.
