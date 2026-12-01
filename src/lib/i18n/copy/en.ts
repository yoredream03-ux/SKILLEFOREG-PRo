/** Copy Text utility (post-V5 tool): paste, edit and copy plain text. */
export const copyEn = {
  'copy.eyebrow': 'Utility',
  'copy.title': 'Copy text',
  'copy.subtitle': 'Paste or type anything, then copy the whole thing with one tap.',
  'copy.label': 'Text to copy',
  'copy.placeholder': 'Paste or type your text here…',
  'copy.hint': 'Links, emoji and multiple lines are preserved. Your text never leaves this device.',
  'copy.action': 'Copy text',
  'copy.clear': 'Clear',
  'copy.copied': 'Copied to clipboard.',
  'copy.failed': 'Could not copy. Select the text and copy it manually.',
  'copy.count': 'Characters: {chars} · Words: {words}',
  'copy.localNote': 'Copying uses your device clipboard only. No backend is connected in this build.',
} as const

export type CopyKey = keyof typeof copyEn
