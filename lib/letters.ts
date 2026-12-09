export const LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const

export type Letter = (typeof LETTERS)[number]

export function isLetter(value: string): value is Letter {
  return (LETTERS as readonly string[]).includes(value)
}

export function letterToSlug(letter: Letter) {
  return letter.toLowerCase()
}

export function slugToLetter(slug: string): Letter | null {
  const letter = slug.toUpperCase()
  return isLetter(letter) ? letter : null
}
