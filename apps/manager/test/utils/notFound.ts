import { isRouteErrorResponse } from 'react-router'

// Only the tests that assert the default 404 page expect these development logs.
export function mockNotFoundLogs(path: string): void {
  const { error, warn } = console
  const warnings = vi.spyOn(console, 'warn').mockImplementation((...args) => {
    const [message] = args
    if (
      args.length === 1 &&
      typeof message === 'string' &&
      message.trimEnd() === `No routes matched location "${path}"`
    ) {
      return
    }
    warn(...args)
  })
  const errors = vi.spyOn(console, 'error').mockImplementation((...args) => {
    const [message, response, component] = args
    if (
      isRouteErrorResponse(response) &&
      response.status === 404 &&
      response.statusText === 'Not Found' &&
      (response.data === null || response.data === `Error: No route matches URL "${path}"`)
    ) {
      const fromRouter =
        args.length === 2 &&
        (message === 'Error handled by React Router default ErrorBoundary:' ||
          message === 'React Router caught the following error during render')
      const fromHome =
        args.length === 4 &&
        message === '%o\n\n%s\n\n%s\n' &&
        component === 'The above error occurred in the <Home> component.'
      if (fromRouter || fromHome) return
    }
    error(...args)
  })
  onTestFinished(() => {
    errors.mockRestore()
    warnings.mockRestore()
  })
}
