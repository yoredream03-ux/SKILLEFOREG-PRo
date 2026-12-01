import { describe, expect, it, vi } from 'vitest'
import {
  listTimestampedBackups,
  removeTimestampedBackups,
  writeTimestampedBackup,
} from '@/lib/backup'

const PREFIX = 'skillforge:test:backup:'

function backupKeys(): string[] {
  const keys: string[] = []
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (key?.startsWith(PREFIX)) keys.push(key)
  }
  return keys
}

describe('timestamped backups', () => {
  it('writes a snapshot and keeps only the three newest backups', () => {
    for (let index = 0; index < 5; index += 1) {
      expect(writeTimestampedBackup(window.localStorage, PREFIX, { index })).not.toBeNull()
    }

    expect(backupKeys()).toHaveLength(3)
  })

  it('returns null when storage rejects the write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    expect(writeTimestampedBackup(window.localStorage, PREFIX, { index: 1 })).toBeNull()
  })

  it('reports UTF-8 byte sizes and the number of removed snapshots', () => {
    const value = { text: 'مرحبا' }
    writeTimestampedBackup(window.localStorage, PREFIX, value)

    const [entry] = listTimestampedBackups(window.localStorage, PREFIX)
    expect(entry.bytes).toBe(new TextEncoder().encode(JSON.stringify(value)).byteLength)
    expect(removeTimestampedBackups(window.localStorage, PREFIX)).toBe(1)
    expect(backupKeys()).toHaveLength(0)
  })

  it('returns zero when removal is rejected', () => {
    writeTimestampedBackup(window.localStorage, PREFIX, { index: 1 })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })

    expect(removeTimestampedBackups(window.localStorage, PREFIX)).toBe(0)
  })

  it('counts only the snapshots that were actually removed', () => {
    writeTimestampedBackup(window.localStorage, PREFIX, { index: 1 })
    writeTimestampedBackup(window.localStorage, PREFIX, { index: 2 })
    const blocked = backupKeys()[0]
    const original = Storage.prototype.removeItem
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (
      this: Storage,
      key: string,
    ) {
      if (key === blocked) throw new DOMException('Blocked', 'SecurityError')
      original.call(this, key)
    })

    expect(removeTimestampedBackups(window.localStorage, PREFIX)).toBe(1)
    expect(window.localStorage.getItem(blocked)).not.toBeNull()
  })
})
