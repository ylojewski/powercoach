import { type UserConfig } from 'tsdown'

export const config: UserConfig = {
  deps: { neverBundle: true },
  dts: true,
  entry: 'src/index.ts',
  fixedExtension: false,
  format: 'esm',
  sourcemap: true,
  target: 'node26',
  tsconfig: 'tsconfig.src.json'
}
