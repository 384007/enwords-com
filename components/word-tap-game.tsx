'use client'

// Listen-and-tap word game for /play/[slug] pages. Child-safety rules:
// no tracking, no ads, no network calls; progress (stars + completed
// slugs) lives only in localStorage; audio speaks only after a tap
// (iOS autoplay policy). Adapted from Gemini's WordTapGame draft.
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export type TapOption = { slug: string; word: string; emoji: string | null; image?: string | null; letter: string }

type WordTapGameProps = {
  targetSlug: string
  targetWord: string
  targetZh: string
  exampleEn: string
  options: TapOption[]
  nextSlug: string
  nextWord: string
  nextHref: string
  labels: {
    listen: string
    hint: string
    wrong: string
    solved: string
    playAgain: string
    next: string
    stars: string
    ages: string
  }
}

const STORAGE_KEY = 'enwords_play_progress_v1'

type Progress = { stars: number; completed: string[] }

function readProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { stars: 0, completed: [] }
    const parsed = JSON.parse(raw) as Partial<Progress>
    return {
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      completed: Array.isArray(parsed.completed)
        ? parsed.completed.filter((v): v is string => typeof v === 'string')
        : [],
    }
  } catch {
    return { stars: 0, completed: [] }
  }
}

function playTone(kind: 'win' | 'oops') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    const notes = kind === 'win' ? [523.25, 659.25, 783.99] : [260, 210]
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = kind === 'win' ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.09)
      gain.gain.setValueAtTime(0.001, now + idx * 0.09)
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.09 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.24)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.09)
      osc.stop(now + idx * 0.09 + 0.25)
    })
  } catch {
    // Sound is a bonus; never break the game for it.
  }
}

export function WordTapGame({
  targetSlug,
  targetWord,
  targetZh,
  exampleEn,
  options,
  nextSlug,
  nextWord,
  nextHref,
  labels,
}: WordTapGameProps) {
  const router = useRouter()
  const [stars, setStars] = useState(0)
  const [status, setStatus] = useState<'idle' | 'wrong' | 'solved'>('idle')
  const [wrongSlug, setWrongSlug] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    setStars(readProgress().stars)
    setStatus('idle')
    setWrongSlug(null)
  }, [targetSlug])

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    },
    [],
  )

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return
    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      utterance.rate = 0.85
      utterance.pitch = 1.05
      window.speechSynthesis.speak(utterance)
    } catch {
      // TTS unavailable: the word is still shown on screen.
    }
  }, [])

  const handleTap = (option: TapOption) => {
    if (status === 'solved') return
    if (option.slug === targetSlug) {
      setStatus('solved')
      setWrongSlug(null)
      playTone('win')
      speak(`Great job! ${targetWord}. ${exampleEn}`)
      const current = readProgress()
      const updated: Progress = {
        stars: current.stars + 1,
        completed: current.completed.includes(targetSlug)
          ? current.completed
          : [...current.completed, targetSlug],
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      } catch {
        // Private mode etc.: progress simply does not persist.
      }
      setStars(updated.stars)
      if (nextSlug !== targetSlug) {
        timerRef.current = window.setTimeout(() => router.push(nextHref), 2800)
      }
    } else {
      setStatus('wrong')
      setWrongSlug(option.slug)
      playTone('oops')
      speak(`Try again! Find ${targetWord}.`)
    }
  }

  const handleReplay = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setStatus('idle')
    setWrongSlug(null)
    speak(targetWord)
  }

  const fill = (text: string) => text.replace('{word}', targetWord).replace('{zh}', targetZh)

  return (
    <section
      aria-label={fill(labels.hint)}
      className="rounded-3xl border border-border bg-card p-5 sm:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="rounded-full bg-background px-4 py-1.5 text-lg font-bold" aria-label={`${labels.stars}: ${stars}`}>
          ⭐ {stars}
        </span>
        <span className="text-sm font-semibold text-muted-foreground">{labels.ages}</span>
      </div>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={() => speak(targetWord)}
          className="min-h-18 touch-manipulation rounded-full bg-primary px-10 py-4 text-2xl font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          🔊 {fill(labels.listen)}
        </button>
        <p className="mt-4 text-lg font-semibold" role="status">
          {status === 'solved' ? fill(labels.solved) : status === 'wrong' ? fill(labels.wrong) : fill(labels.hint)}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5" role="group" aria-label={fill(labels.hint)}>
        {options.map((option) => {
          const isCorrect = status === 'solved' && option.slug === targetSlug
          const isWrong = wrongSlug === option.slug
          return (
            <button
              key={option.slug}
              type="button"
              onClick={() => handleTap(option)}
              aria-label={option.word}
              className={`flex min-h-36 touch-manipulation flex-col items-center justify-center gap-2 rounded-3xl border-4 bg-background p-3 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-44 ${
                isCorrect
                  ? 'scale-105 border-accent'
                  : isWrong
                    ? 'border-transparent opacity-50'
                    : 'border-transparent hover:border-primary'
              }`}
            >
              {option.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={option.image} alt="" width={512} height={512} loading="lazy" className="aspect-square w-full max-w-36 rounded-2xl object-cover sm:max-w-44" />
              ) : option.emoji ? (
                <span aria-hidden="true" className="text-6xl sm:text-7xl">
                  {option.emoji}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-20 place-items-center rounded-3xl bg-primary text-5xl font-bold text-primary-foreground sm:size-24"
                >
                  {option.letter}
                </span>
              )}
              <span className="text-lg font-bold">{option.word}</span>
            </button>
          )
        })}
      </div>

      {status === 'solved' ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReplay}
            className="touch-manipulation rounded-full border border-border px-6 py-3 font-bold transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            ↻ {labels.playAgain}
          </button>
          <Link
            href={nextHref}
            onClick={() => {
              if (timerRef.current !== null) window.clearTimeout(timerRef.current)
            }}
            className="rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground transition hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {labels.next.replace('{word}', nextWord)} →
          </Link>
        </div>
      ) : null}
    </section>
  )
}
