import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MarkdownView } from '@/components/ui/MarkdownView'

describe('safe Markdown renderer', () => {
  it('renders headings, inline formatting, lists, code and safe links', () => {
    const { container } = render(
      <MarkdownView
        content={[
          '# Prompt Architect',
          '',
          'Clarify **intent** and keep `constraints` explicit.',
          '',
          '- Restate the goal',
          '- List failure modes',
          '',
          '```ts',
          'const ok = true',
          '```',
          '',
          '[OpenAI](https://openai.com)',
        ].join('\n')}
      />,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Prompt Architect' })).toBeInTheDocument()
    expect(container.querySelector('strong')?.textContent).toBe('intent')
    expect(container.querySelector('code')?.textContent).toContain('constraints')
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(container.querySelector('pre code')?.textContent).toBe('const ok = true')

    const link = screen.getByRole('link', { name: 'OpenAI' })
    expect(link).toHaveAttribute('href', 'https://openai.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer noopener')
  })

  it('shows raw HTML as inert text and never creates executable nodes', () => {
    const { container } = render(
      <MarkdownView
        content={'<script>alert("x")</script>\n\n<img src=x onerror="alert(1)">'}
      />,
    )

    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toContain('<script>alert("x")</script>')
    expect(container.textContent).toContain('<img src=x onerror="alert(1)">')
  })

  it('drops javascript, data and protocol-relative links', () => {
    const { container } = render(
      <MarkdownView
        content={
          '[javascript](javascript:alert) [data](data:text/html) [protocol](//evil.example)'
        }
      />,
    )

    expect(container.querySelector('a')).toBeNull()
    expect(container.textContent).toContain('javascript')
    expect(container.textContent).toContain('data')
    expect(container.textContent).toContain('protocol')
    expect(container.textContent).not.toContain('javascript:alert')
    expect(container.textContent).not.toContain('//evil.example')
  })

  it('accepts internal paths and fragments but not missing targets', () => {
    const { container } = render(
      <MarkdownView content={'[Docs](/help) [Top](#output) [Broken]()'} />,
    )

    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/help')
    expect(screen.getByRole('link', { name: 'Top' })).toHaveAttribute('href', '#output')
    expect(screen.queryByRole('link', { name: 'Broken' })).not.toBeInTheDocument()
    expect(container.querySelectorAll('a')).toHaveLength(2)
  })
})
