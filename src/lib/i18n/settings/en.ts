/** Settings page copy (Phase 6). */
export const settingsEn = {
  'settings.eyebrow': 'Settings',
  'settings.title': 'Make the workspace yours',
  'settings.subtitle':
    'Appearance, language, motion and full control over the data stored in this browser.',
  'settings.localNote':
    'All settings and data stay in this browser. No account, backend or payments are connected.',

  'settings.appearance.title': 'Appearance & language',
  'settings.appearance.subtitle': 'Preferences are saved locally and apply immediately.',

  'settings.theme.label': 'Theme',
  'settings.theme.hint': 'Dark is the default. System follows your device setting.',
  'settings.theme.dark': 'Dark',
  'settings.theme.light': 'Light',
  'settings.theme.system': 'System',

  'settings.language.label': 'Language',
  'settings.language.hint': 'Switches the interface language and text direction immediately.',
  'settings.language.en': 'English',
  'settings.language.ar': 'العربية',

  'settings.motion.label': 'Motion',
  'settings.motion.hint': 'Reduce animations and transitions across the workspace.',
  'settings.motion.system': 'Follow system',
  'settings.motion.reduce': 'Reduce motion',
  'settings.motion.effectiveReduce': 'Reduced motion is active now.',
  'settings.motion.effectiveFull': 'Full motion is active now.',

  'settings.data.title': 'Workspace data',
  'settings.data.subtitle': 'Export a backup, restore one, or return to the shipped defaults.',
  'settings.data.export': 'Export workspace JSON',
  'settings.data.exportHint':
    'Library, XP, published skills, reviews and votes. Builder drafts have their own export in the Builder.',
  'settings.data.exportSuccess': 'Workspace exported.',
  'settings.data.exportFailed': 'Download is unavailable in this browser.',
  'settings.data.import': 'Import workspace JSON',
  'settings.data.importHint':
    'A valid SkillForge export replaces the current workspace. Invalid files change nothing.',
  'settings.data.importLabel': 'Choose a workspace JSON file',
  'settings.data.importing': 'Reading file…',
  'settings.data.importSuccess': 'Workspace imported: {saved} saved skills, {reviews} reviews.',
  'settings.data.importErrors.empty': 'The file is empty.',
  'settings.data.importErrors.json': 'The file is not valid JSON.',
  'settings.data.importErrors.version': 'This export uses an unsupported schema version.',
  'settings.data.importErrors.shape': 'The file is missing or has invalid workspace fields.',
  'settings.data.reset': 'Reset workspace data',
  'settings.data.resetHint':
    'Removes saved skills, XP changes, reviews, votes, published skills and Builder drafts. Appearance and language preferences are kept.',
  'settings.data.resetTitle': 'Reset workspace data?',
  'settings.data.resetBody':
    'This restores the shipped demo defaults and deletes everything you added locally. It cannot be undone.',
  'settings.data.resetConfirm': 'Reset data',
  'settings.data.resetCancel': 'Cancel',
  'settings.data.resetDone': 'Workspace reset to the shipped defaults.',

  'settings.storage.title': 'Stored in this browser',
  'settings.storage.body':
    'The workspace key is {key}. Clearing browser storage removes it — export first if you want a copy.',
} as const

export type SettingsKey = keyof typeof settingsEn
