type PageIntroProps = {
  eyebrow: string
  title: string
  description?: string
}

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold text-accent">{eyebrow}</p>
      <h1 className="mt-2 text-4xl font-bold leading-tight text-balance sm:text-5xl">{title}</h1>
      {description && (
        <p className="mt-5 text-lg leading-8 text-muted-foreground text-pretty">{description}</p>
      )}
    </div>
  )
}
