/** My Skills (Phase 3) copy: owned, saved and vault collections. */
export const libraryEn = {
  'library.eyebrow': 'My Skills',
  'library.title': 'Your skills, in one place',
  'library.subtitle': 'Owned skills, saved skills and your vault — all stored in this browser.',
  'library.demoNote': 'Demo workspace — every collection below is local sample data.',
  'library.local': 'Local only',

  'library.tabs.label': 'Skill collections',
  'library.tabs.owned': 'Owned',
  'library.tabs.saved': 'Saved',
  'library.tabs.vault': 'Vault',

  'library.count': '{count} skills',
  'library.hint': 'Skills disappear from here only when you remove them.',

  'library.empty.owned.title': 'No owned skills yet',
  'library.empty.owned.body': 'Skills you create in the Builder appear here as soon as you save them.',
  'library.empty.saved.title': 'Nothing saved yet',
  'library.empty.saved.body': 'Use the bookmark on any skill card to save it to your library.',
  'library.empty.vault.title': 'Your vault is empty',
  'library.empty.vault.body': 'Use the star on any skill to keep it in your vault.',
  'library.empty.action': 'Browse marketplace',
} as const

export type LibraryKey = keyof typeof libraryEn
