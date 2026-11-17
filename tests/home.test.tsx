import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { useI18n } from '@/hooks/useI18n'
import { HomePage } from '@/pages/HomePage'
import { renderWithProviders } from './test-utils'

function LocaleProbe() {
  const { locale, dir } = useI18n()
  return <output data-testid="probe">{`${locale}:${dir}`}</output>
}

describe('HomePage', () => {
  it('renders the hero heading and primary call to action', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Build products that/i)
    expect(screen.getByRole('link', { name: /Explore the app/i })).toHaveAttribute('href', '/dashboard')
  })

  it('exposes translated navigation sections', () => {
    renderWithProviders(<HomePage />)

    expect(screen.getByRole('heading', { level: 2, name: /Everything you need/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /Ready to build/i })).toBeInTheDocument()
  })
})

describe('language switching', () => {
  it('updates the provider, document direction and translated copy', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(
      <>
        <LanguageToggle />
        <LocaleProbe />
      </>,
    )

    expect(screen.getByTestId('probe')).toHaveTextContent('en:ltr')

    await user.click(screen.getByRole('button', { name: /Switch to العربية/i }))

    expect(screen.getByTestId('probe')).toHaveTextContent('ar:rtl')
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    expect(document.documentElement).toHaveAttribute('lang', 'ar')
  })
})
