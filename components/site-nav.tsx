'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export type NavItem = {
  href: string
  label: string
}

function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

function isActivePath(pathname: string, href: string) {
  const current = normalizePath(pathname)
  const target = normalizePath(href)
  const isHomeLink = target.split('/').length <= 2
  if (isHomeLink) return current === target
  return current === target || current.startsWith(`${target}/`)
}

export function SiteNav({ items, label }: { items: readonly NavItem[]; label: string }) {
  const pathname = usePathname()

  return (
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:overflow-visible sm:px-0">
      <ul className="flex w-max gap-1 sm:w-auto">
        {items.map((item) => {
          const active = isActivePath(pathname, item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'block rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-card hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
