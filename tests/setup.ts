import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

/**
 * jsdom does not implement matchMedia. A plain implementation (instead of vi.fn)
 * is used so `restoreMocks: true` cannot wipe it between tests.
 */
function createMatchMedia(query: string): MediaQueryList {
  return {
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  } as unknown as MediaQueryList
}

window.matchMedia = createMatchMedia

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  document.documentElement.removeAttribute('dir')
  document.documentElement.classList.remove('dark')
})
