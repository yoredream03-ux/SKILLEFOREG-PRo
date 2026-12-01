import { afterEach, describe, expect, it, vi } from 'vitest'
import { copyText } from '@/lib/clipboard'

function stubClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
}

function stubExecCommand(result: boolean) {
  const execCommand = vi.fn(() => result)
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    value: execCommand,
  })
  return execCommand
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard')
  Reflect.deleteProperty(document, 'execCommand')
})

describe('copyText', () => {
  it('uses the async Clipboard API when it is available', async () => {
    const writeText = vi.fn(async () => {})
    stubClipboard(writeText)
    const execCommand = stubExecCommand(true)

    await expect(copyText('hello')).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(execCommand).not.toHaveBeenCalled()
  })

  it('falls back to execCommand when the Clipboard API rejects', async () => {
    stubClipboard(async () => {
      throw new Error('permission denied')
    })
    const execCommand = stubExecCommand(true)

    await expect(copyText('hello')).resolves.toBe(true)
    expect(execCommand).toHaveBeenCalledWith('copy')
    // The temporary textarea must never be left in the document.
    expect(document.querySelector('textarea[aria-hidden="true"]')).toBeNull()
  })

  it('falls back when the Clipboard API is missing entirely', async () => {
    Reflect.deleteProperty(navigator, 'clipboard')
    const execCommand = stubExecCommand(true)

    await expect(copyText('hello')).resolves.toBe(true)
    expect(execCommand).toHaveBeenCalledWith('copy')
  })

  it('reports failure when both clipboard paths fail', async () => {
    stubClipboard(async () => {
      throw new Error('permission denied')
    })
    stubExecCommand(false)

    await expect(copyText('hello')).resolves.toBe(false)
    expect(document.querySelector('textarea[aria-hidden="true"]')).toBeNull()
  })

  it('returns false for empty input without touching the clipboard', async () => {
    const writeText = vi.fn(async () => {})
    stubClipboard(writeText)

    await expect(copyText('')).resolves.toBe(false)
    expect(writeText).not.toHaveBeenCalled()
  })

  it('restores focus after the legacy fallback', async () => {
    stubClipboard(async () => {
      throw new Error('permission denied')
    })
    stubExecCommand(true)

    const trigger = document.createElement('button')
    document.body.append(trigger)
    trigger.focus()

    await copyText('hello')

    expect(document.activeElement).toBe(trigger)
    trigger.remove()
  })
})
