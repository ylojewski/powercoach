import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { render } from "@testing-library/react";
// src/lib/react/PathnameProbe.tsx
function PathnameProbe({ testId }) {
	const location = useLocation();
	return /* @__PURE__ */ jsx("div", {
		"data-testid": testId,
		children: location.pathname
	});
}
// src/lib/react/renderWithRouter.tsx
function renderWithRouter(ui, { initialEntry = "/", path = "*", pathnameProbe, ...renderOptions } = {}) {
	const resolvedPathnameProbeTestId = pathnameProbe === true ? "pathname" : pathnameProbe || void 0;
	return render(/* @__PURE__ */ jsx(MemoryRouter, {
		initialEntries: [initialEntry],
		children: /* @__PURE__ */ jsx(Routes, { children: /* @__PURE__ */ jsx(Route, {
			element: /* @__PURE__ */ jsxs(Fragment, { children: [resolvedPathnameProbeTestId ? /* @__PURE__ */ jsx(PathnameProbe, { testId: resolvedPathnameProbeTestId }) : null, ui] }),
			path
		}) })
	}), renderOptions);
}
export { PathnameProbe, renderWithRouter };

//# sourceMappingURL=index.js.map