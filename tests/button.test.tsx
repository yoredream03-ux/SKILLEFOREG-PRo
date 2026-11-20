import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/Button'

describe('Button', () => {
  it('renders its label as an accessible button', () => {
    render(<Button>Save changes</Button>)
    const button = screen.getByRole('button', { name: 'Save changes' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveClass('btn-ripple')
  })

  it('calls the click handler', async () => {
    const user = userEvent.setup({ delay: null })
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Continue</Button>)

    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('blocks interaction while loading', () => {
    render(<Button isLoading>Continue</Button>)
    const button = screen.getByRole('button', { name: 'Continue' })

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })
})
