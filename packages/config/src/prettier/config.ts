import { type Config } from 'prettier'
import sortJsonPlugin from 'prettier-plugin-sort-json'

import { packageJsonSortOrder } from './packageJsonSortOrder'

export const config: Config = {
  overrides: [
    {
      files: 'package.json',
      options: {
        jsonRecursiveSort: true,
        jsonSortOrder: packageJsonSortOrder,
        parser: 'json',
        plugins: [sortJsonPlugin],
        printWidth: 100,
        tabWidth: 2
      }
    }
  ]
}
