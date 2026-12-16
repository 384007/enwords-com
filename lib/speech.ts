/**
 * Pure speech normalization and pronunciation scoring helpers for the
 * browser-only Speak & Practice module. Runs 100% client-side with zero
 * server requests or audio persistence.
 */

export type StarRating = 1 | 2 | 3

export type PronunciationScore = {
  stars: StarRating
  matchedTranscript: string
  similarity: number
  exact: boolean
}

/** Normalize English speech text for fair comparison with SpeechRecognition output. */
export function normalizeSpeechText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Compute Levenshtein edit distance between two normalized strings. */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  let curr = new Array<number>(b.length + 1)

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    const tmp = prev
    prev = curr
    curr = tmp
  }

  return prev[b.length]
}

/** Normalized string similarity in [0, 1]. */
export function stringSimilarity(a: string, b: string): number {
  const normA = normalizeSpeechText(a)
  const normB = normalizeSpeechText(b)
  if (!normA && !normB) return 1
  if (!normA || !normB) return 0
  if (normA === normB) return 1
  const maxLen = Math.max(normA.length, normB.length)
  return Math.max(0, 1 - levenshteinDistance(normA, normB) / maxLen)
}

/** Lightweight phonetic skeleton so toddler approximations / homophones get fair credit. */
function phoneticSkeleton(word: string): string {
  const norm = normalizeSpeechText(word)
  if (!norm) return ''
  return norm
    .replace(/ph/g, 'f')
    .replace(/kn/g, 'n')
    .replace(/wr/g, 'r')
    .replace(/ck/g, 'k')
    .replace(/qu/g, 'kw')
    .replace(/[aeiouy]+/g, 'a')
    .replace(/(.)\1+/g, '$1')
}

function scoreSingleHypothesis(target: string, hypothesis: string): PronunciationScore {
  const normTarget = normalizeSpeechText(target)
  const normSpoken = normalizeSpeechText(hypothesis)

  if (!normSpoken) {
    return { stars: 1, matchedTranscript: hypothesis.trim(), similarity: 0, exact: false }
  }

  if (normSpoken === normTarget) {
    return { stars: 3, matchedTranscript: hypothesis.trim(), similarity: 1, exact: true }
  }

  const targetTokens = normTarget.split(' ').filter(Boolean)
  const spokenTokens = normSpoken.split(' ').filter(Boolean)

  // Single-word target: accept "an apple" / "the apple" / exact token inclusion at 3 stars.
  if (targetTokens.length === 1) {
    const targetWord = targetTokens[0]
    if (spokenTokens.includes(targetWord)) {
      return { stars: 3, matchedTranscript: hypothesis.trim(), similarity: 0.95, exact: true }
    }

    const bestTokenSimilarity = spokenTokens.reduce(
      (best, token) => Math.max(best, stringSimilarity(targetWord, token)),
      0,
    )
    const skeletonMatch = spokenTokens.some(
      (token) => phoneticSkeleton(token) === phoneticSkeleton(targetWord),
    )

    const similarity = Math.max(bestTokenSimilarity, skeletonMatch ? 0.78 : 0)
    const stars: StarRating = similarity >= 0.85 ? 3 : similarity >= 0.55 ? 2 : 1
    return { stars, matchedTranscript: hypothesis.trim(), similarity, exact: false }
  }

  // Sentence target: combine token recall and whole-string similarity.
  const matchedWords = targetTokens.filter((token) => spokenTokens.includes(token)).length
  const tokenCoverage = targetTokens.length > 0 ? matchedWords / targetTokens.length : 0
  const wholeSimilarity = stringSimilarity(normTarget, normSpoken)
  const similarity = Math.max(wholeSimilarity, tokenCoverage * 0.95)
  const stars: StarRating = similarity >= 0.8 ? 3 : similarity >= 0.5 ? 2 : 1

  return {
    stars,
    matchedTranscript: hypothesis.trim(),
    similarity,
    exact: tokenCoverage === 1 && spokenTokens.length === targetTokens.length,
  }
}

/**
 * Evaluate all SpeechRecognition alternatives against the target word or sentence
 * and return the best encouraging 1–3 star result.
 */
export function scorePronunciation(
  target: string,
  alternatives: readonly string[],
): PronunciationScore {
  const nonEmpty = alternatives.map((item) => item.trim()).filter(Boolean)
  if (nonEmpty.length === 0) {
    return { stars: 1, matchedTranscript: '', similarity: 0, exact: false }
  }

  let best = scoreSingleHypothesis(target, nonEmpty[0])
  for (let i = 1; i < nonEmpty.length; i += 1) {
    const candidate = scoreSingleHypothesis(target, nonEmpty[i])
    if (
      candidate.stars > best.stars ||
      (candidate.stars === best.stars && candidate.similarity > best.similarity)
    ) {
      best = candidate
    }
  }
  return best
}
