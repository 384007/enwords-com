import '@fontsource-variable/fredoka'
import Link from 'next/link'
import './globals.css'
import { LOCALE_META, LOCALES } from '@/lib/i18n/config'
import { NOT_FOUND_COPY } from '@/lib/i18n/not-found-copy'

export default function RootNotFound() {
  const en = NOT_FOUND_COPY.en
  const zh = NOT_FOUND_COPY.zh

  return (
    <html lang="en" className="bg-background">
      <body className="flex min-h-screen flex-col font-sans text-foreground antialiased">
        <main className="mx-auto flex max-w-3xl flex-1 flex-col items-start justify-center gap-6 px-5 py-24 sm:px-8">
          <p className="text-sm font-semibold text-accent">{en.code}</p>
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">
            {en.title} / {zh.title}
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">{en.message}</p>
          <p className="text-lg leading-8 text-muted-foreground">{zh.message}</p>
          <div className="flex flex-wrap gap-3">
            {LOCALES.map((locale) => (
              <Link
                key={locale}
                href={LOCALE_META[locale].path}
                className="rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {NOT_FOUND_COPY[locale].backHome}
              </Link>
            ))}
          </div>
        </main>
      </body>
    </html>
  )
}
