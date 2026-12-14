import { UserFacingError } from '../errors'

interface ItemsBody {
  result?: Array<{ entries?: Array<{ type?: unknown }> }>
}

export function baseTypeNames(body: unknown): string[] {
  const names = ((body as ItemsBody | null)?.result ?? []).flatMap((group) =>
    (group.entries ?? []).flatMap((entry) => (typeof entry.type === 'string' ? [entry.type] : [])),
  )
  if (names.length === 0) throw new UserFacingError('The trade site sent unexpected item data')
  return [...new Set(names)]
}

const isSpace = (char: string | undefined) => char === undefined || /\s/.test(char)

function containsWord(name: string, word: string): boolean {
  for (let at = name.indexOf(word); at !== -1; at = name.indexOf(word, at + 1)) {
    if (isSpace(name[at - 1]) && isSpace(name[at + word.length])) return true
  }
  return false
}

export function magicBaseType(name: string, types: string[]): string | undefined {
  let found: string | undefined
  for (const type of types) {
    if (type.length > (found?.length ?? 0) && containsWord(name, type)) found = type
  }
  return found
}
