import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Tabs } from '@/components/ui/Tabs'
import { renderWithProviders } from './test-utils'

const ITEMS = [
  { id: 'featured', label: 'Featured' },
  { id: 'trending', label: 'Trending' },
  { id: 'saved', label: 'Saved' },
] as const

function TabsHarness() {
  const [value, setValue] = useState<string>('featured')
  return (
    <Tabs items={ITEMS} value={value} onChange={setValue} label="Skill filters">
      <p>{value}</p>
    </Tabs>
  )
}

function tab(name: string) {
  return screen.getByRole('tab', { name })
}

describe('Tabs keyboard support', () => {
  it('moves right then wraps in LTR', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(<TabsHarness />)

    tab('Featured').focus()
    await user.keyboard('{ArrowRight}')
    expect(tab('Trending')).toHaveFocus()
    expect(tab('Trending')).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowRight}')
    expect(tab('Saved')).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(tab('Featured')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(tab('Saved')).toHaveFocus()

    await user.keyboard('{Home}')
    expect(tab('Featured')).toHaveFocus()
    await user.keyboard('{End}')
    expect(tab('Saved')).toHaveFocus()
  })

  it('mirrors arrow directions in RTL', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithProviders(
      <div dir="rtl">
        <TabsHarness />
      </div>,
    )

    tab('Featured').focus()
    await user.keyboard('{ArrowRight}')
    expect(tab('Saved')).toHaveFocus()
    expect(tab('Saved')).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowLeft}')
    expect(tab('Featured')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(tab('Trending')).toHaveFocus()

    await user.keyboard('{Home}')
    expect(tab('Featured')).toHaveFocus()
    await user.keyboard('{End}')
    expect(tab('Saved')).toHaveFocus()
  })
})
