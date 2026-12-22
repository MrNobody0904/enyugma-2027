import type { ReactNode } from "react"

interface TopBarProps {
  children: ReactNode
  navLabel: string
  className?: string
}

/** The painted signboard across the top of every screen. */
export function TopBar({ children, navLabel, className = "" }: TopBarProps) {
  return (
    // Not quite opaque on purpose: Chromium can draw a WebGL canvas offset when a
    // fully opaque layer covers part of it.
    <header
      className={`pointer-events-auto w-full opacity-[0.999] ${className}`}
    >
      <div className="bg-katha">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-3 sm:h-16 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <img
              className="h-7 w-auto shrink-0 sm:h-10"
              src="/assets/enyugma-title.svg"
              alt="Enyugma"
            />
            <span className="hidden truncate pt-1 font-heading text-lg text-malai md:inline">
              IIIT Bhagalpur, 2027
            </span>
          </div>
          <nav
            aria-label={navLabel}
            className="flex shrink-0 items-center gap-2.5 sm:gap-4"
          >
            {children}
          </nav>
        </div>
      </div>
      <div aria-hidden="true" className="manjusha-strip" />
    </header>
  )
}
