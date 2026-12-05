import { ReactElement } from "react";
import { RenderOptions, RenderResult } from "@testing-library/react";
export interface PathnameProbeProps {
  testId: string;
}
export declare function PathnameProbe({ testId }: PathnameProbeProps): ReactElement;
export interface RenderWithRouterOptions extends RenderOptions {
  initialEntry?: string;
  path?: string;
  pathnameProbe?: boolean | string;
}
export declare function renderWithRouter(ui: ReactElement, { initialEntry, path, pathnameProbe, ...renderOptions }?: RenderWithRouterOptions): RenderResult;