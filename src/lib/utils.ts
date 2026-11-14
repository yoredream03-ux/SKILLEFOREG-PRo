/** Minimal class-name joiner. Keeps dependencies lean; falsy values are dropped. */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}

/** Attribute bag for links that leave the app (prevents tabnabbing and referrer leaks). */
export const externalLinkProps = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const

/** Exhaustiveness helper for discriminated unions. */
export function assertNever(value: never): never {
  throw new Error(`Unhandled variant: ${JSON.stringify(value)}`)
}
