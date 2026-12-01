import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from './test-utils'

afterEach(() => {
  Reflect.deleteProperty(document, 'execCommand')
})

describe('copy text utility', () => {
  it('disables Copy until there is text, then copies and confirms success', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    const area = await screen.findByLabelText('Text to copy')
    const copyButton = screen.getByRole('button', { name: 'Copy text' })
    expect(copyButton).toBeDisabled()

    await user.type(area, 'Hello from SkillForge')
    expect(copyButton).toBeEnabled()

    await user.click(copyButton)

    const confirmations = await screen.findAllByText('Copied to clipboard.')
    expect(confirmations.length).toBeGreaterThan(0)
    await waitFor(async () => {
      expect(await navigator.clipboard.readText()).toBe('Hello from SkillForge')
    })
  })

  it('keeps Copy disabled for whitespace-only input', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    const area = await screen.findByLabelText('Text to copy')
    await user.type(area, '   ')

    expect(screen.getByRole('button', { name: 'Copy text' })).toBeDisabled()
  })

  it('clears the textarea and disables Copy again', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    const area = await screen.findByLabelText('Text to copy')
    await user.type(area, 'Temporary text')
    await user.click(screen.getByRole('button', { name: 'Clear' }))

    expect(area).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Copy text' })).toBeDisabled()
  })

  it('reports live counts and treats an emoji as one character', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    const area = await screen.findByLabelText('Text to copy')
    await user.click(area)
    await user.paste('Hi 🙂')

    expect(screen.getByText('Characters: 4 · Words: 2')).toBeInTheDocument()
  })

  it('copies the text exactly, preserving whitespace and line breaks', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    const area = await screen.findByLabelText('Text to copy')
    await user.click(area)
    await user.paste('  line one\nline two  ')
    await user.click(screen.getByRole('button', { name: 'Copy text' }))

    await waitFor(async () => {
      expect(await navigator.clipboard.readText()).toBe('  line one\nline two  ')
    })
  })

  it('copies with Ctrl+Enter from the text area', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    const area = await screen.findByLabelText('Text to copy')
    await user.type(area, 'Shortcut text')
    await user.keyboard('{Control>}{Enter}{/Control}')

    expect((await screen.findAllByText('Copied to clipboard.')).length).toBeGreaterThan(0)
    expect(area).toHaveValue('Shortcut text')
    await waitFor(async () => {
      expect(await navigator.clipboard.readText()).toBe('Shortcut text')
    })
  })

  it('surfaces a failed copy and keeps the text available', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    const area = await screen.findByLabelText('Text to copy')
    await user.type(area, 'Keep me')

    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'))
    Object.defineProperty(document, 'execCommand', { configurable: true, value: () => false })

    await user.click(screen.getByRole('button', { name: 'Copy text' }))

    const failures = await screen.findAllByText('Could not copy. Select the text and copy it manually.')
    expect(failures.length).toBeGreaterThan(0)
    expect(screen.queryByText('Copied to clipboard.')).not.toBeInTheDocument()
    expect(area).toHaveValue('Keep me')
    expect(screen.getByRole('button', { name: 'Copy text' })).toBeEnabled()
  })

  it('renders localized counts in Arabic and mirrors direction to RTL', async () => {
    window.localStorage.setItem('skillforge:v5:locale', JSON.stringify('ar'))
    const user = userEvent.setup({ delay: null })
    renderApp('/copy')

    expect(await screen.findByRole('heading', { level: 1, name: 'نسخ النص' })).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')

    const area = await screen.findByLabelText('النص المطلوب نسخه')
    await user.click(area)
    await user.paste('Hi 🙂')

    expect(screen.getByText('المحارف: 4 · الكلمات: 2')).toBeInTheDocument()
  })
})
