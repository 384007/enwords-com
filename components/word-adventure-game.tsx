'use client'

// Full word-adventure game for /play/[slug] pages: all nine play modes
// from sui1's 《Sui's Word Adventure》 (meet, listen & find, look & choose,
// spell it, memory match, sort it, rescue time, word puzzle, sentence
// Boss), rebuilt around the page's target word. Child-safety rules: no
// tracking, no ads, no network calls; stars / completed modes / collected
// cards live only in localStorage; audio speaks only after a tap (iOS
// autoplay policy). Every drag interaction has a tap alternative.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'

export type GameWord = {
  slug: string
  word: string
  zh: string
  emoji: string | null
  image?: string | null
  imageAlt?: string
  letter: string
  exampleEn: string
  /** Learn Chinese mode data (en locale only). */
  pinyin?: string
  pinyinPlain?: string
  pinyinInitial?: string
  exampleZh?: string | null
  zhHomo?: string
  zhMnemonic?: string | null
  enHomo?: string
  enMnemonic?: string
}

export type Direction = 'en' | 'zh'

/** A word viewed in one learning direction: in 'zh' direction the
 * Chinese word becomes the target and English the meaning gloss. */
type ViewWord = GameWord & {
  spellText: string
  blankText: string
  sentence: string[]
  pinyinLabel: string | null
  homoLabel: string | null
  homoMnemonic: string | null
}

function toView(word: GameWord, direction: Direction): ViewWord {
  if (direction === 'en') {
    const sentence = word.exampleEn.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean)
    return {
      ...word,
      spellText: word.slug.replace(/[^a-z]/g, ''),
      blankText: word.slug,
      sentence: sentence.length >= 2 && sentence.length <= 10 ? sentence : ['I', 'see', 'a', word.word.toLowerCase()],
      pinyinLabel: null,
      homoLabel: word.zhHomo || null,
      homoMnemonic: word.zhMnemonic || null,
    }
  }
  const example = word.exampleZh || `这是${word.zh}。`
  const chars = [...example.replace(/[。！？.!?，,、\s]/g, '')]
  return {
    ...word,
    word: word.zh,
    zh: word.word,
    exampleEn: example,
    letter: word.pinyinInitial || '?',
    spellText: word.pinyinPlain || word.slug,
    blankText: word.zh,
    sentence: chars.length >= 3 && chars.length <= 11 ? chars : [...`这是${word.zh}`],
    pinyinLabel: word.pinyin || null,
    homoLabel: word.enHomo || null,
    homoMnemonic: word.enMnemonic || null,
  }
}

export type AdventureLabels = {
  stars: string
  ages: string
  modes: Record<ModeId, string>
  meetHint: string
  meetDone: string
  listen: string
  listenHint: string
  pickHint: string
  spellHint: string
  memoryHint: string
  sortHint: string
  rescueHint: string
  rescued: string
  puzzleHint: string
  bossHint: string
  bossDown: string
  great: string
  tryAgain: string
  nextMode: string
  playAgain: string
  nextWord: string
  cardCollected: string
  fullAdventure: string
  tapBasket: string
}

export type ModeId =
  | 'meet'
  | 'listen'
  | 'pick'
  | 'spell'
  | 'memory'
  | 'sort'
  | 'rescue'
  | 'puzzle'
  | 'boss'

const MODES: { id: ModeId; icon: string }[] = [
  { id: 'meet', icon: '👋' },
  { id: 'listen', icon: '👂' },
  { id: 'pick', icon: '👀' },
  { id: 'spell', icon: '🔤' },
  { id: 'memory', icon: '🃏' },
  { id: 'sort', icon: '🧺' },
  { id: 'rescue', icon: '🦀' },
  { id: 'puzzle', icon: '🧩' },
  { id: 'boss', icon: '☁️' },
]

const STORAGE_KEY = 'enwords_play_progress_v2'
const STORAGE_KEY_ZH = 'enwords_play_progress_zh_v1'
const LEGACY_KEY = 'enwords_play_progress_v1'

type Progress = {
  stars: number
  completed: string[]
  cards: string[]
  modes: Record<string, ModeId[]>
}

const EMPTY: Progress = { stars: 0, completed: [], cards: [], modes: {} }

function readProgress(key: string = STORAGE_KEY): Progress {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw) {
      const p = JSON.parse(raw) as Partial<Progress>
      return {
        stars: typeof p.stars === 'number' ? p.stars : 0,
        completed: Array.isArray(p.completed) ? p.completed.filter((v) => typeof v === 'string') : [],
        cards: Array.isArray(p.cards) ? p.cards.filter((v) => typeof v === 'string') : [],
        modes: p.modes && typeof p.modes === 'object' ? (p.modes as Record<string, ModeId[]>) : {},
      }
    }
    const legacy = window.localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const p = JSON.parse(legacy) as Partial<Progress>
      return {
        ...EMPTY,
        stars: typeof p.stars === 'number' ? p.stars : 0,
        completed: Array.isArray(p.completed) ? p.completed.filter((v) => typeof v === 'string') : [],
      }
    }
  } catch {
    // Corrupt/private storage: start fresh, game still plays.
  }
  return EMPTY
}

function writeProgress(progress: Progress, key: string = STORAGE_KEY) {
  try {
    window.localStorage.setItem(key, JSON.stringify(progress))
  } catch {
    // Private mode etc.: progress simply does not persist.
  }
}

function playTone(kind: 'win' | 'oops' | 'pop') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    const notes = kind === 'win' ? [523.25, 659.25, 783.99, 1046.5] : kind === 'pop' ? [660] : [260, 210]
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

/** Deterministic shuffle so SSR and first client render agree. */
function seededShuffle<T>(items: T[], seedText: string): T[] {
  let seed = [...seedText].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7)
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function Picture({
  word,
  size = 'lg',
  eager = false,
  showAlt = false,
}: {
  word: GameWord
  size?: 'lg' | 'md' | 'sm'
  eager?: boolean
  showAlt?: boolean
}) {
  if (word.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={word.image}
        alt={showAlt ? (word.imageAlt ?? '') : ''}
        width={512}
        height={512}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        draggable={false}
        className={`aspect-square object-contain ${
          size === 'lg' ? 'w-full max-w-44' : size === 'md' ? 'w-full max-w-28' : 'w-full max-w-16'
        }`}
      />
    )
  }
  if (word.emoji) {
    return (
      <span aria-hidden="true" className={size === 'lg' ? 'text-7xl sm:text-8xl' : size === 'md' ? 'text-6xl' : 'text-5xl'}>
        {word.emoji}
      </span>
    )
  }
  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center rounded-3xl bg-primary font-bold text-primary-foreground ${
        size === 'lg' ? 'size-28 text-6xl' : size === 'md' ? 'size-20 text-5xl' : 'size-14 text-3xl'
      }`}
    >
      {word.letter}
    </span>
  )
}

type Props = {
  target: GameWord
  pool: GameWord[]
  nextWord: string
  nextHref: string
  labels: AdventureLabels
  /** En locale: offer the Learn Chinese direction with reversed modes. */
  allowChinese?: boolean
  labelsZh?: AdventureLabels
  /** Initial direction; en locale defaults to Learn Chinese. */
  defaultDirection?: Direction
}

export function WordAdventureGame({ target, pool: rawPool, nextWord, nextHref, labels: labelsEn, allowChinese = false, labelsZh, defaultDirection = 'en' }: Props) {
  const [direction, setDirection] = useState<Direction>(defaultDirection)
  const labels = direction === 'zh' && labelsZh ? labelsZh : labelsEn
  const targetView = useMemo(() => toView(target, direction), [target, direction])
  const pool = useMemo(() => rawPool.map((w) => toView(w, direction)), [rawPool, direction])
  const storageKey = direction === 'zh' ? STORAGE_KEY_ZH : STORAGE_KEY
  const [mode, setMode] = useState<ModeId>('meet')
  const [stars, setStars] = useState(0)
  const [doneModes, setDoneModes] = useState<ModeId[]>([])
  const [hasCard, setHasCard] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const [round, setRound] = useState(0)
  const timers = useRef<number[]>([])

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  useEffect(() => {
    const progress = readProgress(storageKey)
    setStars(progress.stars)
    setDoneModes(progress.modes[target.slug] ?? [])
    setHasCard(progress.cards.includes(target.slug))
    setMode('meet')
    setCelebrating(false)
  }, [target.slug, storageKey])

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    },
    [],
  )

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return
    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = direction === 'zh' ? 'zh-CN' : 'en-US'
      utterance.rate = 0.85
      utterance.pitch = 1.05
      window.speechSynthesis.speak(utterance)
    } catch {
      // TTS unavailable: words are still shown on screen.
    }
  }, [direction])

  const fill = useCallback(
    (text: string) => text.replaceAll('{word}', targetView.word).replaceAll('{zh}', targetView.zh),
    [targetView],
  )

  const completeMode = useCallback(
    (done: ModeId, praise?: string) => {
      playTone('win')
      if (praise) speak(praise)
      setCelebrating(true)
      const progress = readProgress(storageKey)
      const already = (progress.modes[target.slug] ?? []).includes(done)
      const modesForWord = already
        ? progress.modes[target.slug]
        : [...(progress.modes[target.slug] ?? []), done]
      const allDone = MODES.every((m) => modesForWord.includes(m.id))
      const updated: Progress = {
        stars: progress.stars + (already ? 0 : 1) + (allDone && !progress.cards.includes(target.slug) ? 2 : 0),
        completed: progress.completed.includes(target.slug)
          ? progress.completed
          : [...progress.completed, target.slug],
        cards:
          allDone && !progress.cards.includes(target.slug)
            ? [...progress.cards, target.slug]
            : progress.cards,
        modes: { ...progress.modes, [target.slug]: modesForWord },
      }
      writeProgress(updated, storageKey)
      setStars(updated.stars)
      setDoneModes(modesForWord)
      setHasCard(updated.cards.includes(target.slug))
    },
    [speak, target.slug, storageKey],
  )

  const switchMode = (next: ModeId) => {
    setMode(next)
    setCelebrating(false)
    setRound((r) => r + 1)
  }

  const nextModeId = MODES[(MODES.findIndex((m) => m.id === mode) + 1) % MODES.length].id
  const allDone = MODES.every((m) => doneModes.includes(m.id))

  const shared = { target: targetView, pool, labels, speak, fill, later, round, direction }

  return (
    <section aria-label={fill(labels.meetHint)} className="rounded-3xl border border-border bg-card p-5 sm:p-8">
      {allowChinese ? (
        <div className="mb-5 grid grid-cols-2 gap-3" role="group" aria-label="Learn Chinese or Learn English">
          <button
            type="button"
            aria-pressed={direction === 'en'}
            onClick={() => setDirection('en')}
            className={`min-h-16 touch-manipulation rounded-3xl border-4 px-3 py-3 text-lg font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xl ${
              direction === 'en' ? 'scale-105 border-accent bg-background' : 'border-transparent bg-background hover:border-primary'
            }`}
          >
            🇬🇧 Learn English
          </button>
          <button
            type="button"
            aria-pressed={direction === 'zh'}
            onClick={() => setDirection('zh')}
            className={`min-h-16 touch-manipulation rounded-3xl border-4 px-3 py-3 text-lg font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xl ${
              direction === 'zh' ? 'scale-105 border-accent bg-background' : 'border-transparent bg-background hover:border-primary'
            }`}
          >
            🇨🇳 Learn Chinese 学中文
          </button>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-4">
        <span className="rounded-full bg-background px-4 py-1.5 text-lg font-bold" aria-label={`${labels.stars}: ${stars}`}>
          ⭐ {stars}
          {hasCard ? <span aria-hidden="true"> 🃏</span> : null}
        </span>
        <span className="text-sm font-semibold text-muted-foreground">{labels.ages}</span>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-9" role="tablist" aria-label={labels.ages}>
        {MODES.map((m) => {
          const active = mode === m.id
          const done = doneModes.includes(m.id)
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchMode(m.id)}
              className={`flex min-h-16 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl border-4 px-1 py-2 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-[13px] ${
                active
                  ? 'border-accent bg-background scale-105'
                  : 'border-transparent bg-background hover:border-primary'
              }`}
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                {done ? '✅' : m.icon}
              </span>
              {labels.modes[m.id]}
            </button>
          )
        })}
      </div>

      <div className="mt-4 h-3 overflow-hidden rounded-full bg-background" aria-hidden="true">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${(doneModes.length / MODES.length) * 100}%` }}
        />
      </div>

      {celebrating ? (
        <div className="mt-6 text-center" role="status">
          <p className="text-5xl" aria-hidden="true">
            🎉⭐🎉
          </p>
          <p className="mt-3 text-2xl font-bold">{fill(labels.great)}</p>
          {allDone ? <p className="mt-2 text-lg font-semibold">🃏 {fill(labels.cardCollected)}</p> : null}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {!allDone ? (
              <button
                type="button"
                onClick={() => switchMode(nextModeId)}
                className="min-h-14 touch-manipulation rounded-full bg-accent px-8 py-3 text-xl font-bold text-accent-foreground transition hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {labels.modes[nextModeId]} →
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => switchMode(mode)}
              className="min-h-14 touch-manipulation rounded-full border border-border px-6 py-3 text-lg font-bold transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              ↻ {labels.playAgain}
            </button>
            <Link
              href={nextHref}
              className="inline-flex min-h-14 items-center rounded-full bg-primary px-6 py-3 text-lg font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {labels.nextWord.replace('{word}', nextWord)} →
            </Link>
          </div>
        </div>
      ) : (
        <div key={`${mode}-${round}`} className="mt-2">
          {mode === 'meet' && <MeetMode {...shared} onDone={() => completeMode('meet', `${targetView.word}。${targetView.exampleEn}`)} />}
          {mode === 'listen' && <ListenMode {...shared} onDone={() => completeMode('listen', direction === 'zh' ? `太棒了！${targetView.word}。` : `Great job! ${targetView.word}.`)} />}
          {mode === 'pick' && <PickMode {...shared} onDone={() => completeMode('pick', direction === 'zh' ? `太棒了！${targetView.word}。` : `Great job! ${targetView.word}.`)} />}
          {mode === 'spell' && <SpellMode {...shared} onDone={() => completeMode('spell', direction === 'zh' ? `${targetView.word}！太棒了！` : `${targetView.word}! Great spelling!`)} />}
          {mode === 'memory' && <MemoryMode {...shared} onDone={() => completeMode('memory', direction === 'zh' ? '太棒了！都找到了！' : 'Great job! You found the pairs!')} />}
          {mode === 'sort' && <SortMode {...shared} onDone={() => completeMode('sort', direction === 'zh' ? '太棒了！分好啦！' : 'Great job! All sorted!')} />}
          {mode === 'rescue' && <RescueMode {...shared} onDone={() => completeMode('rescue', direction === 'zh' ? '救出来啦！' : 'Yay! Rescued!')} />}
          {mode === 'puzzle' && <PuzzleMode {...shared} onDone={() => completeMode('puzzle', direction === 'zh' ? `太棒了！${targetView.word}。` : `Great job! ${targetView.word}.`)} />}
          {mode === 'boss' && <BossMode {...shared} onDone={() => completeMode('boss', targetView.exampleEn)} />}
        </div>
      )}

      <div className="mt-7 text-center">
        <a
          href="/game/full/"
          className="inline-flex min-h-12 items-center rounded-full border border-border px-6 py-2.5 font-bold transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          🗺️ {labels.fullAdventure}
        </a>
      </div>
    </section>
  )
}

type ModeProps = {
  target: ViewWord
  pool: ViewWord[]
  direction: Direction
  labels: AdventureLabels
  speak: (text: string) => void
  fill: (text: string) => string
  later: (fn: () => void, ms: number) => void
  round: number
  onDone: () => void
}

function Hint({ text }: { text: string }) {
  return (
    <p className="mt-4 text-center text-lg font-semibold" role="status">
      {text}
    </p>
  )
}

function SpeakButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-16 touch-manipulation rounded-full bg-primary px-8 py-3.5 text-2xl font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      🔊 {label}
    </button>
  )
}

function MeetMode({ target, labels, speak, fill, onDone }: ModeProps) {
  const [taps, setTaps] = useState(0)
  return (
    <div className="text-center">
      <Hint text={fill(labels.meetHint)} />
      <button
        type="button"
        aria-label={target.word}
        onClick={() => {
          playTone('pop')
          speak(taps === 0 ? target.word : `${target.word}. ${target.exampleEn}`)
          setTaps((t) => t + 1)
        }}
        className="mx-auto mt-5 flex min-h-56 w-full max-w-sm touch-manipulation flex-col items-center justify-center gap-3 rounded-3xl border-4 border-transparent bg-background p-6 transition hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Picture word={target} eager showAlt />
        <span className="text-4xl font-bold">{target.word}</span>
        {target.pinyinLabel ? (
          <span className="text-2xl font-semibold text-accent">{target.pinyinLabel}</span>
        ) : null}
        <span className="text-xl font-semibold text-muted-foreground">{target.zh}</span>
        {target.homoLabel ? (
          <span className="rounded-full bg-accent px-4 py-1.5 text-lg font-bold text-accent-foreground">
            🗣️ {target.homoLabel}
          </span>
        ) : null}
        {target.homoMnemonic ? (
          <span className="text-base font-semibold leading-6">{target.homoMnemonic}</span>
        ) : null}
      </button>
      <p className="mx-auto mt-4 max-w-md text-lg">{target.exampleEn}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <SpeakButton label={fill(labels.listen)} onClick={() => speak(`${target.word}. ${target.exampleEn}`)} />
        <button
          type="button"
          onClick={onDone}
          className="min-h-16 touch-manipulation rounded-full bg-accent px-8 py-3.5 text-2xl font-bold text-accent-foreground transition hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          ✅ {labels.meetDone}
        </button>
      </div>
    </div>
  )
}

function ChoiceCards({
  options,
  targetSlug,
  onPick,
  wrongSlug,
  solvedSlug,
  showWords = true,
}: {
  options: ViewWord[]
  targetSlug: string
  onPick: (word: ViewWord) => void
  wrongSlug: string | null
  solvedSlug: string | null
  showWords?: boolean
}) {
  return (
    <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5" role="group">
      {options.map((option) => (
        <button
          key={option.slug}
          type="button"
          onClick={() => onPick(option)}
          aria-label={option.word}
          className={`flex min-h-36 touch-manipulation flex-col items-center justify-center gap-2 rounded-3xl border-4 bg-background p-3 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-44 ${
            solvedSlug === option.slug
              ? 'scale-105 border-accent'
              : wrongSlug === option.slug
                ? 'border-transparent opacity-40'
                : 'border-transparent hover:border-primary'
          }`}
        >
          <Picture word={option} size="md" />
          {showWords ? <span className="text-lg font-bold">{option.word}</span> : null}
          {solvedSlug === option.slug && option.slug === targetSlug ? <span aria-hidden="true">⭐</span> : null}
        </button>
      ))}
    </div>
  )
}

function ListenMode({ target, pool, labels, speak, fill, later, round, direction, onDone }: ModeProps) {
  const options = useMemo(
    () => seededShuffle(pool.slice(0, 3), `${target.slug}-listen-${round}`),
    [pool, target.slug, round],
  )
  const [wrong, setWrong] = useState<string | null>(null)
  const [solved, setSolved] = useState<string | null>(null)
  return (
    <div className="text-center">
      <div className="mt-4">
        <SpeakButton label={fill(labels.listen)} onClick={() => speak(target.word)} />
      </div>
      <Hint text={wrong ? fill(labels.tryAgain) : fill(labels.listenHint)} />
      <ChoiceCards
        options={options}
        targetSlug={target.slug}
        wrongSlug={wrong}
        solvedSlug={solved}
        showWords={direction === 'en'}
        onPick={(option) => {
          if (solved) return
          if (option.slug === target.slug) {
            setSolved(option.slug)
            later(onDone, 700)
          } else {
            setWrong(option.slug)
            playTone('oops')
            speak(direction === 'zh' ? `再试一次！找${target.word}。` : `Try again! Find ${target.word}.`)
          }
        }}
      />
    </div>
  )
}

function PickMode({ target, pool, labels, speak, fill, later, round, onDone }: ModeProps) {
  const options = useMemo(
    () => seededShuffle(pool.slice(0, 3), `${target.slug}-pick-${round}`),
    [pool, target.slug, round],
  )
  const [wrong, setWrong] = useState<string | null>(null)
  const [solved, setSolved] = useState<string | null>(null)
  return (
    <div className="text-center">
      <Hint text={wrong ? fill(labels.tryAgain) : fill(labels.pickHint)} />
      <div className="mx-auto mt-5 flex w-full max-w-xs flex-col items-center gap-2 rounded-3xl bg-background p-6">
        <Picture word={target} showAlt />
        <span className="text-xl font-semibold text-muted-foreground">{target.zh}</span>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5" role="group">
        {options.map((option) => (
          <button
            key={option.slug}
            type="button"
            aria-label={option.word}
            onClick={() => {
              if (solved) return
              speak(option.word)
              if (option.slug === target.slug) {
                setSolved(option.slug)
                later(onDone, 700)
              } else {
                setWrong(option.slug)
                playTone('oops')
              }
            }}
            className={`min-h-20 touch-manipulation rounded-3xl border-4 bg-background px-2 py-4 text-2xl font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              solved === option.slug
                ? 'scale-105 border-accent'
                : wrong === option.slug
                  ? 'border-transparent opacity-40'
                  : 'border-transparent hover:border-primary'
            }`}
          >
            {option.word}
          </button>
        ))}
      </div>
    </div>
  )
}

function SpellMode({ target, labels, speak, fill, later, round, onDone }: ModeProps) {
  const letters = useMemo(() => target.spellText.split(''), [target.spellText])
  const tiles = useMemo(
    () =>
      seededShuffle(
        letters.map((letter, index) => ({ id: index, letter })),
        `${target.slug}-spell-${target.spellText}-${round}`,
      ),
    [letters, target.slug, target.spellText, round],
  )
  const [placed, setPlaced] = useState<number[]>([])
  const [wrongId, setWrongId] = useState<number | null>(null)
  const done = placed.length === letters.length

  return (
    <div className="text-center">
      <Hint text={wrongId !== null ? fill(labels.tryAgain) : fill(labels.spellHint)} />
      <div className="mx-auto mt-5 flex w-full max-w-xs flex-col items-center gap-1 rounded-3xl bg-background p-4">
        <Picture word={target} size="md" showAlt />
        <span className="font-semibold text-muted-foreground">{target.zh}</span>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2" aria-label={target.word}>
        {letters.map((letter, index) => (
          <span
            key={index}
            className={`grid size-14 place-items-center rounded-2xl border-4 text-3xl font-bold uppercase sm:size-16 ${
              index < placed.length ? 'border-accent bg-background' : 'border-dashed border-border bg-background/60'
            }`}
          >
            {index < placed.length ? letter : <span className="opacity-25">{letter}</span>}
          </span>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2" role="group">
        {tiles.map((tile) => {
          const used = placed.includes(tile.id)
          return (
            <button
              key={tile.id}
              type="button"
              disabled={used || done}
              aria-label={tile.letter}
              onClick={() => {
                speak(tile.letter)
                if (tile.letter === letters[placed.length]) {
                  playTone('pop')
                  setWrongId(null)
                  const next = [...placed, tile.id]
                  setPlaced(next)
                  if (next.length === letters.length) later(onDone, 800)
                } else {
                  setWrongId(tile.id)
                  playTone('oops')
                }
              }}
              className={`size-14 touch-manipulation rounded-2xl text-3xl font-bold uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-16 ${
                used
                  ? 'bg-background opacity-25'
                  : wrongId === tile.id
                    ? 'bg-background opacity-40'
                    : 'bg-primary text-primary-foreground hover:bg-primary-hover'
              }`}
            >
              {tile.letter}
            </button>
          )
        })}
      </div>
      <div className="mt-5">
        <SpeakButton label={fill(labels.listen)} onClick={() => speak(target.word)} />
      </div>
    </div>
  )
}

function MemoryMode({ target, pool, labels, speak, fill, later, round, direction, onDone }: ModeProps) {
  const cards = useMemo(() => {
    const words = pool.slice(0, 3)
    return seededShuffle(
      words.flatMap((word) => [
        { key: `${word.slug}-a`, word },
        { key: `${word.slug}-b`, word },
      ]),
      `${target.slug}-memory-${round}`,
    )
  }, [pool, target.slug, round])
  const [flipped, setFlipped] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const busy = useRef(false)

  return (
    <div className="text-center">
      <Hint text={fill(labels.memoryHint)} />
      <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 sm:gap-4" role="group">
        {cards.map((card) => {
          const faceUp = flipped.includes(card.key) || matched.includes(card.word.slug)
          return (
            <button
              key={card.key}
              type="button"
              aria-label={faceUp ? card.word.word : '?'}
              onClick={() => {
                if (busy.current || faceUp) return
                playTone('pop')
                const next = [...flipped, card.key]
                setFlipped(next)
                if (next.length === 2) {
                  const [first, second] = next.map((key) => cards.find((c) => c.key === key)!)
                  if (first.word.slug === second.word.slug) {
                    speak(first.word.word)
                    const nextMatched = [...matched, first.word.slug]
                    setMatched(nextMatched)
                    setFlipped([])
                    if (nextMatched.length === 3) later(onDone, 800)
                  } else {
                    busy.current = true
                    playTone('oops')
                    later(() => {
                      setFlipped([])
                      busy.current = false
                    }, 900)
                  }
                }
              }}
              className={`flex min-h-28 touch-manipulation flex-col items-center justify-center gap-1 rounded-3xl border-4 p-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-32 ${
                matched.includes(card.word.slug)
                  ? 'border-accent bg-background'
                  : faceUp
                    ? 'border-primary bg-background'
                    : 'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover'
              }`}
            >
              {faceUp ? (
                direction === 'zh' && card.key.endsWith('-b') ? (
                  <>
                    <span className="text-3xl font-bold">{card.word.word}</span>
                    <span className="text-sm font-semibold text-accent">{card.word.pinyinLabel}</span>
                  </>
                ) : (
                  <>
                    <Picture word={card.word} size="sm" />
                    <span className="font-bold">{card.word.word}</span>
                  </>
                )
              ) : (
                <span aria-hidden="true" className="text-5xl">
                  ⭐
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SortMode({ target, pool, labels, speak, fill, later, round, onDone }: ModeProps) {
  // Four cards across (up to) three letter baskets; target always included.
  const cards = useMemo(() => {
    const picked: ViewWord[] = [target]
    for (const word of pool.slice(1)) {
      if (picked.length >= 4) break
      if (new Set(picked.map((w) => w.letter)).size < 3 || picked.some((w) => w.letter === word.letter)) {
        picked.push(word)
      }
    }
    return seededShuffle(picked, `${target.slug}-sort-${round}`)
  }, [pool, target, round])
  const baskets = useMemo(() => [...new Set(cards.map((w) => w.letter))].sort(), [cards])
  const [sorted, setSorted] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [wrongBasket, setWrongBasket] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ slug: string; x: number; y: number } | null>(null)
  const dragMoved = useRef(false)

  const drop = useCallback(
    (slug: string, letter: string) => {
      const word = cards.find((w) => w.slug === slug)
      if (!word || sorted.includes(slug)) return
      if (word.letter === letter) {
        playTone('pop')
        speak(word.word)
        const next = [...sorted, slug]
        setSorted(next)
        setSelected(null)
        setWrongBasket(null)
        if (next.length === cards.length) later(onDone, 700)
      } else {
        playTone('oops')
        setWrongBasket(letter)
      }
    },
    [cards, sorted, speak, later, onDone],
  )

  return (
    <div className="text-center">
      <Hint text={selected ? fill(labels.tapBasket) : fill(labels.sortHint)} />
      <div className="mt-6 flex flex-wrap justify-center gap-3" role="group">
        {cards.map((word) => {
          const isSorted = sorted.includes(word.slug)
          const isDragging = drag?.slug === word.slug
          return (
            <button
              key={word.slug}
              type="button"
              aria-label={word.word}
              disabled={isSorted}
              style={
                isDragging
                  ? { transform: `translate(${drag.x}px, ${drag.y}px) scale(1.08)`, zIndex: 20, position: 'relative' }
                  : undefined
              }
              onPointerDown={(event) => {
                if (isSorted) return
                dragMoved.current = false
                const startX = event.clientX
                const startY = event.clientY
                const move = (e: PointerEvent) => {
                  const dx = e.clientX - startX
                  const dy = e.clientY - startY
                  if (Math.abs(dx) + Math.abs(dy) > 12) dragMoved.current = true
                  setDrag({ slug: word.slug, x: dx, y: dy })
                }
                const up = (e: PointerEvent) => {
                  window.removeEventListener('pointermove', move)
                  window.removeEventListener('pointerup', up)
                  setDrag(null)
                  if (dragMoved.current) {
                    const el = document.elementFromPoint(e.clientX, e.clientY)
                    const basket = el?.closest<HTMLElement>('[data-basket]')
                    if (basket?.dataset.basket) drop(word.slug, basket.dataset.basket)
                  }
                }
                window.addEventListener('pointermove', move)
                window.addEventListener('pointerup', up)
              }}
              onClick={() => {
                if (dragMoved.current) return
                speak(word.word)
                setSelected(selected === word.slug ? null : word.slug)
              }}
              className={`flex min-h-28 w-24 touch-none flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-background p-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                isSorted
                  ? 'border-accent opacity-50'
                  : selected === word.slug
                    ? 'scale-105 border-accent'
                    : 'border-transparent hover:border-primary'
              }`}
            >
              <Picture word={word} size="sm" />
              <span className="font-bold">{isSorted ? '✅' : word.word}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-4" role="group">
        {baskets.map((letter) => (
          <button
            key={letter}
            type="button"
            data-basket={letter}
            aria-label={letter}
            onClick={() => {
              if (selected) drop(selected, letter)
              else speak(letter)
            }}
            className={`flex min-h-28 w-28 touch-manipulation flex-col items-center justify-center rounded-b-[2.5rem] rounded-t-2xl border-4 bg-background p-3 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              wrongBasket === letter ? 'border-transparent opacity-50' : 'border-primary hover:border-accent'
            }`}
          >
            <span aria-hidden="true" className="text-4xl">
              🧺
            </span>
            <span className="text-4xl font-bold">{letter}</span>
            <span aria-hidden="true" className="text-sm">
              {cards
                .filter((w) => w.letter === letter && sorted.includes(w.slug))
                .map(() => '⭐')
                .join('')}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function RescueMode({ target, pool, labels, speak, fill, later, round, direction, onDone }: ModeProps) {
  const rounds = useMemo(() => pool.slice(0, 3), [pool])
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [seconds, setSeconds] = useState(30)
  const [started, setStarted] = useState(false)
  const current = rounds[Math.min(step, rounds.length - 1)]
  const options = useMemo(
    () =>
      seededShuffle(
        [current, ...pool.filter((w) => w.slug !== current.slug).slice(0, 2)],
        `${target.slug}-rescue-${round}-${step}`,
      ),
    [current, pool, target.slug, round, step],
  )

  useEffect(() => {
    if (!started || step >= rounds.length) return
    const id = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(id)
  }, [started, step, rounds.length])

  return (
    <div className="text-center">
      <Hint text={step >= rounds.length ? fill(labels.rescued) : fill(labels.rescueHint)} />
      <div className="mx-auto mt-4 max-w-md" aria-hidden="true">
        <div className="flex items-end justify-between text-4xl">
          <span style={{ transform: `translateX(${(step / rounds.length) * 60}px)` }} className="transition-transform duration-500">
            🦀
          </span>
          <span>{step >= rounds.length ? '🏝️🎉' : '🏝️'}</span>
        </div>
        <div className="mt-2 h-4 overflow-hidden rounded-full bg-background">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${seconds <= 8 ? 'bg-red-400' : 'bg-accent'}`}
            style={{ width: `${(seconds / 30) * 100}%` }}
          />
        </div>
        <p className="mt-1 text-sm font-bold text-muted-foreground">
          ⏰ {seconds} · {step}/{rounds.length}
        </p>
      </div>
      {!started ? (
        <div className="mt-6">
          <SpeakButton
            label={fill(labels.listen)}
            onClick={() => {
              setStarted(true)
              speak(current.word)
            }}
          />
        </div>
      ) : step < rounds.length ? (
        <>
          <div className="mt-4">
            <SpeakButton label={fill(labels.listen)} onClick={() => speak(current.word)} />
          </div>
          {wrong ? <Hint text={fill(labels.tryAgain)} /> : null}
          <ChoiceCards
            options={options}
            targetSlug={current.slug}
            wrongSlug={wrong}
            solvedSlug={null}
            showWords={direction === 'en'}
            onPick={(option) => {
              if (option.slug === current.slug) {
                playTone('pop')
                speak(option.word)
                setWrong(null)
                const next = step + 1
                setStep(next)
                if (next >= rounds.length) later(onDone, 700)
                else later(() => speak(rounds[next].word), 600)
              } else {
                setWrong(option.slug)
                playTone('oops')
              }
            }}
          />
        </>
      ) : null}
    </div>
  )
}

function PuzzleMode({ target, pool, labels, speak, fill, later, round, onDone }: ModeProps) {
  const options = useMemo(
    () => seededShuffle(pool.slice(0, 3), `${target.slug}-puzzle-${round}`),
    [pool, target.slug, round],
  )
  const [wrong, setWrong] = useState<string | null>(null)
  const [solved, setSolved] = useState<string | null>(null)
  const blanked = useMemo(() => {
    const pattern = new RegExp(target.blankText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    return pattern.test(target.exampleEn) ? target.exampleEn.replace(pattern, '_____') : null
  }, [target])

  return (
    <div className="text-center">
      <Hint text={wrong ? fill(labels.tryAgain) : fill(labels.puzzleHint)} />
      <div className="mx-auto mt-5 max-w-md rounded-3xl bg-background p-6">
        <p aria-hidden="true" className="text-5xl">
          🧒💭
        </p>
        <p className="mt-3 text-2xl font-bold">{target.zh}</p>
        {target.homoLabel ? (
          <p className="mt-2 font-semibold text-accent">🗣️ {target.homoLabel}</p>
        ) : null}
        {blanked ? <p className="mt-2 text-lg text-muted-foreground">{blanked}</p> : null}
      </div>
      <ChoiceCards
        options={options}
        targetSlug={target.slug}
        wrongSlug={wrong}
        solvedSlug={solved}
        showWords={false}
        onPick={(option) => {
          if (solved) return
          speak(option.word)
          if (option.slug === target.slug) {
            setSolved(option.slug)
            later(onDone, 700)
          } else {
            setWrong(option.slug)
            playTone('oops')
          }
        }}
      />
    </div>
  )
}

function BossMode({ target, labels, speak, fill, later, round, direction, onDone }: ModeProps) {
  const sentence = target.sentence
  const chips = useMemo(
    () =>
      seededShuffle(
        sentence.map((word, index) => ({ id: index, word })),
        `${target.slug}-boss-${round}`,
      ),
    [sentence, target.slug, round],
  )
  const [placed, setPlaced] = useState<number[]>([])
  const [wrongId, setWrongId] = useState<number | null>(null)
  const done = placed.length === sentence.length
  const hp = sentence.length - placed.length

  return (
    <div className="text-center">
      <Hint text={done ? fill(labels.bossDown) : wrongId !== null ? fill(labels.tryAgain) : fill(labels.bossHint)} />
      <div className="mt-4 text-7xl" aria-hidden="true">
        {done ? '🌈☀️' : hp <= 1 ? '☁️😟' : '☁️😠'}
      </div>
      <div className="mt-2 text-xl" aria-hidden="true">
        {'❤️'.repeat(Math.max(hp, 0))}
      </div>
      <div className="mx-auto mt-5 flex min-h-16 max-w-lg flex-wrap items-center justify-center gap-2 rounded-3xl bg-background p-4">
        {placed.length === 0 ? (
          <span className="text-muted-foreground">…</span>
        ) : (
          placed.map((id) => (
            <span key={id} className="rounded-full bg-accent px-4 py-2 text-xl font-bold text-accent-foreground">
              {sentence[id]}
            </span>
          ))
        )}
        {done ? <span className="text-2xl font-bold">{direction === 'zh' ? '。' : '.'}</span> : null}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2" role="group">
        {chips.map((chip) => {
          const used = placed.includes(chip.id)
          return (
            <button
              key={chip.id}
              type="button"
              disabled={used || done}
              aria-label={chip.word}
              onClick={() => {
                speak(chip.word)
                if (chip.word === sentence[placed.length]) {
                  playTone('pop')
                  setWrongId(null)
                  const next = [...placed, chip.id]
                  setPlaced(next)
                  if (next.length === sentence.length) later(onDone, 900)
                } else {
                  setWrongId(chip.id)
                  playTone('oops')
                }
              }}
              className={`min-h-14 touch-manipulation rounded-full px-5 py-3 text-xl font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                used
                  ? 'bg-background opacity-25'
                  : wrongId === chip.id
                    ? 'bg-background opacity-40'
                    : 'bg-primary text-primary-foreground hover:bg-primary-hover'
              }`}
            >
              {chip.word}
            </button>
          )
        })}
      </div>
      <div className="mt-5">
        <SpeakButton label={fill(labels.listen)} onClick={() => speak(direction === 'zh' ? sentence.join('') : sentence.join(' '))} />
      </div>
    </div>
  )
}
