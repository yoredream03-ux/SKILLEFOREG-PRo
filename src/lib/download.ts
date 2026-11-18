/** Download a text file in the browser. Returns false when Blob URLs are unavailable. */
export function downloadTextFile(
  filename: string,
  text: string,
  mime = 'text/markdown;charset=utf-8',
): boolean {
  if (typeof URL.createObjectURL !== 'function') return false

  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
  return true
}

/** Frontmatter + body for a portable SKILL.md export. */
export function buildSkillMarkdown(skill: {
  readonly name: { readonly en: string }
  readonly slug: string
  readonly version: string
  readonly category: string
  readonly tags: readonly string[]
  readonly content: string
}, authorHandle: string): string {
  return [
    '---',
    `name: ${skill.name.en}`,
    `slug: ${skill.slug}`,
    `version: ${skill.version}`,
    `category: ${skill.category}`,
    `author: ${authorHandle}`,
    `tags: ${skill.tags.join(', ')}`,
    '---',
    '',
    skill.content,
    '',
  ].join('\n')
}
