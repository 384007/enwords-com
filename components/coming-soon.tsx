type ComingSoonProps = {
  title: string
  message: string
  items?: readonly string[]
}

export function ComingSoon({ title, message, items }: ComingSoonProps) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/60 p-8 sm:p-10">
      <p className="text-xl font-bold">{title}</p>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground text-pretty">{message}</p>
      {items && items.length > 0 && (
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item} className="rounded-2xl bg-background/70 px-5 py-4 text-sm font-medium">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
