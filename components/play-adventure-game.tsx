'use client'

// Code-split entry for the adventure game so /play/[slug] first paint
// stays light; SSR stays on so mode names are in the server HTML.
import dynamic from 'next/dynamic'
import type { ComponentProps } from 'react'
import type { WordAdventureGame as WordAdventureGameType } from './word-adventure-game'

const WordAdventureGame = dynamic(
  () => import('./word-adventure-game').then((mod) => mod.WordAdventureGame),
  {
    loading: () => (
      <section aria-busy="true" className="rounded-3xl border border-border bg-card p-8 text-center text-5xl">
        🎮
      </section>
    ),
  },
)

export function PlayAdventureGame(props: ComponentProps<typeof WordAdventureGameType>) {
  return <WordAdventureGame {...props} />
}
