import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

/**
 * jsdom does not implement matchMedia. A plain implementation (instead of vi.fn)
 * is used so `restoreMocks: true` cannot wipe it between tests.
 */
function createMatchMedia(query: string): MediaQueryList {
  return {
    // Reduced motion is on in tests so count-up/animations settle immediately.
    matches: query.includes('prefers-reduced-motion'),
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
  document.documentElement.removeAttribute('data-reduce-motion')
  document.documentElement.classList.remove('dark', 'theme-transition')
})
