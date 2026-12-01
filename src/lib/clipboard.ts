/**
 * Copy text to the OS clipboard.
 *
 * The async Clipboard API needs a secure context and a user gesture; some
 * Android WebViews and older browsers only expose `execCommand('copy')`.
 * We try the modern API first and fall back to a temporary textarea so the
 * Copy action keeps working in every supported environment.
 */
export async function copyText(text: string): Promise<boolean> {
  if (!text) return false

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Permission denied or insecure context — fall through to the legacy path.
  }

  return legacyCopy(text)
}

function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false

  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const selection = document.getSelection()
  const previousRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null

  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.setAttribute('aria-hidden', 'true')
  area.setAttribute('tabindex', '-1')
  area.style.position = 'fixed'
  area.style.top = '0'
  area.style.left = '-9999px'
  area.style.opacity = '0'
  // 16px stops iOS from zooming the viewport when the temporary field is focused.
  area.style.fontSize = '16px'
  document.body.append(area)

  try {
    area.select()
    area.setSelectionRange(0, area.value.length)
    return typeof document.execCommand === 'function' && document.execCommand('copy')
  } catch {
    return false
  } finally {
    area.remove()

    // The temporary field steals focus and selection; put both back so the
    // user stays where they were (and a mobile keyboard does not close).
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    if (previousRange && selection) {
      selection.removeAllRanges()
      selection.addRange(previousRange)
    }
  }
}
