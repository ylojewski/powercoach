import { render, screen } from '@testing-library/react'
import { createRoot } from 'react-dom/client'
import { compile } from 'tailwindcss'
import { type MockedFunction } from 'vitest'

import page from '../index.html?raw'

const createRootMock = createRoot as MockedFunction<typeof createRoot>
const renderMock = vi.fn()

vi.mock('react-dom/client', () => {
  const _createRoot = vi.fn().mockImplementation(() => ({
    render: renderMock
  }))
  return {
    createRoot: _createRoot,
    default: { createRoot: _createRoot }
  }
})

describe('main', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('does not force Home past the visible viewport when mobile browser controls are open', async () => {
    const { body } = new DOMParser().parseFromString(page, 'text/html')
    // Vitest omits stylesheets. Resolve the actual page utilities, independent of their names.
    const utilities = await compile('@tailwind utilities;')
    const style = document.createElement('style')
    style.textContent = utilities.build(Array.from(body.classList))
    const originalBody = document.body
    document.head.append(style)
    document.body = body
    try {
      const { height, minHeight } = getComputedStyle(document.body)
      // 100vh and 100lvh use the large viewport even when Home has less space.
      expect(minHeight).not.toMatch(/^100l?vh$/)
      expect(height).not.toMatch(/^100l?vh$/)
    } finally {
      document.body = originalBody
      style.remove()
    }
  })

  it('boots app in #root with StrictMode enabled', async () => {
    render(<div id="root" data-testid="root"></div>)

    await import('./main')

    expect(createRootMock).toHaveBeenCalledExactlyOnceWith(await screen.findByTestId('root'))
    expect(renderMock).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        type: Symbol.for('react.strict_mode')
      })
    )
  })

  it('throws if #root is missing', async () => {
    render(<div></div>)

    await expect(import('./main')).rejects.toThrow(/Root element not found/i)
  })
})
