/**
 * Small, bounded local backups for destructive imports.
 *
 * Imports replace the workspace immediately; writing a timestamped snapshot
 * first gives the user a recovery path if they picked the wrong file. Backups
 * are capped so repeated imports cannot consume the whole storage quota.
 */

export const MAX_BACKUPS = 3

export interface TimestampedBackup {
  readonly key: string
  readonly timestamp: number
  /** UTF-8 payload size, shown in the restore UI. */
  readonly bytes: number
}

function utf8Bytes(value: string): number {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(value).byteLength
  return value.length
}

export function writeTimestampedBackup(
  storage: Storage | undefined,
  prefix: string,
  value: unknown,
): string | null {
  if (!storage) return null

  const key = `${prefix}${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    return null
  }

  pruneBackups(storage, prefix)
  return key
}

/** Newest-first snapshots under a prefix, with the metadata the restore UI needs. */
export function listTimestampedBackups(
  storage: Storage | undefined,
  prefix: string,
): TimestampedBackup[] {
  if (!storage) return []

  const entries: TimestampedBackup[] = []
  for (const key of keysWithPrefix(storage, prefix)) {
    let value: string | null = null
    try {
      value = storage.getItem(key)
    } catch {
      continue
    }
    if (value === null) continue

    const rawTimestamp = key.slice(prefix.length).split('-')[0]
    const timestamp = Number(rawTimestamp)
    entries.push({
      key,
      timestamp: Number.isFinite(timestamp) ? timestamp : 0,
      bytes: utf8Bytes(value),
    })
  }

  return entries.sort((a, b) => b.timestamp - a.timestamp)
}

/** Read one snapshot without exposing storage errors to the caller. */
export function readTimestampedBackup(storage: Storage | undefined, key: string): string | null {
  if (!storage) return null
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

/** Delete one snapshot. Returns false when storage rejects the removal. */
export function deleteTimestampedBackup(storage: Storage | undefined, key: string): boolean {
  if (!storage) return false
  try {
    storage.removeItem(key)
    return true
  } catch {
    return false
  }
}

/**
 * Remove every snapshot under a prefix (workspace reset and “delete all”).
 * Returns how many keys were actually removed so the UI can report a partial
 * failure instead of claiming everything was deleted.
 */
export function removeTimestampedBackups(storage: Storage | undefined, prefix: string): number {
  if (!storage) return 0
  let removed = 0
  for (const key of keysWithPrefix(storage, prefix)) {
    try {
      storage.removeItem(key)
      removed += 1
    } catch {
      /* best-effort cleanup */
    }
  }
  return removed
}

function keysWithPrefix(storage: Storage, prefix: string): string[] {
  const keys: string[] = []
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index)
    if (key?.startsWith(prefix)) keys.push(key)
  }
  return keys
}

function pruneBackups(storage: Storage, prefix: string): void {
  const keys = keysWithPrefix(storage, prefix).sort()
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_BACKUPS))) {
    try {
      storage.removeItem(key)
    } catch {
      /* the backup is already written; pruning is best-effort */
    }
  }
}
