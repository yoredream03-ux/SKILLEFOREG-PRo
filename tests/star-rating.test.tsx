import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { StarRating } from '@/components/ui/StarRating'
import { renderWithProviders } from './test-utils'

function RatingHarness() {
  const [value, setValue] = useState(3)
  return <StarRating value={value} onChange={setValue} label="Rating" />
}

describe('StarRating keyboard support', () => {
  it('moves focus and value across repeated arrow presses in LTR', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<RatingHarness />)

    screen.getByRole('radio', { name: 'Rating 3' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Rating 4' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Rating 4' })).toHaveAttribute('aria-checked', 'true')

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Rating 5' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Rating 5' })).toHaveAttribute('aria-checked', 'true')

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'Rating 4' })).toHaveFocus()

    await user.keyboard('{End}')
    expect(screen.getByRole('radio', { name: 'Rating 5' })).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('radio', { name: 'Rating 1' })).toHaveFocus()
  })

  it('mirrors horizontal arrow directions in RTL', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(
      <div dir="rtl">
        <RatingHarness />
      </div>,
    )

    screen.getByRole('radio', { name: 'Rating 3' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Rating 2' })).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'Rating 3' })).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('radio', { name: 'Rating 4' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Rating 3' })).toHaveFocus()
  })
})
