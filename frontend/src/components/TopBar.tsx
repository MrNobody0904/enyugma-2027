import { useEffect, useRef, useState, type ReactNode } from "react"
import { Menu, X } from "lucide-react"
import { REGISTER_URL } from "@/data/exhibition"

export interface TopBarItem {
  label: string
  onClick: () => void
  icon?: ReactNode
  /** Keep only the icon visible when the bar is narrow */
  iconOnly?: boolean
  ariaLabel?: string
  pressed?: boolean
}

interface TopBarProps {
  navLabel: string
  items: TopBarItem[]
  /** Show the Unstop registration link */
  register?: boolean
  className?: string
}

function ItemButton({
  item,
  compact,
  onDone,
}: {
  item: TopBarItem
  compact?: boolean
  onDone?: () => void
}) {
  return (
    <button
      type="button"
      onClick={() => {
        onDone?.()
        item.onClick()
      }}
      aria-label={item.ariaLabel}
      aria-pressed={item.pressed}
      className="plate plate-malai"
    >
      {item.icon}
      <span className={compact && item.iconOnly ? "hidden md:inline" : ""}>
        {item.label}
      </span>
    </button>
  )
}

/**
 * The painted signboard across the top of every screen. With more than two
 * things in it, phones and small tablets get the registration link and a menu.
 */
export function TopBar({
  navLabel,
  items,
  register = false,
  className = "",
}: TopBarProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLElement | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const collapses = items.length + (register ? 1 : 0) > 2

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      e.stopPropagation()
      setOpen(false)
      menuButtonRef.current?.focus()
    }
    // The menu only exists below this width; don't leave it open past it
    const wide = window.matchMedia("(min-width: 768px)")
    const onWide = () => setOpen(false)
    window.addEventListener("pointerdown", onDown)
    window.addEventListener("keydown", onKey, true)
    wide.addEventListener("change", onWide)
    return () => {
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("keydown", onKey, true)
      wide.removeEventListener("change", onWide)
    }
  }, [open])

  return (
    // Not quite opaque on purpose: Chromium can draw a WebGL canvas offset when a
    // fully opaque layer covers part of it.
    <header
      ref={rootRef}
      className={`topbar pointer-events-auto relative w-full opacity-[0.999] ${className}`}
    >
      <div className="topbar-inner bg-katha">
        <div className="topbar-row mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-4">
            <img
              className="topbar-logo w-auto shrink-0"
              src="/assets/enyugma-title.svg"
              alt="Enyugma"
            />
            <span className="hidden truncate pt-1 font-heading text-lg text-malai lg:inline">
              IIIT Bhagalpur, 2027
            </span>
          </div>
          <nav
            aria-label={navLabel}
            className="flex shrink-0 items-center gap-2 sm:gap-3 md:gap-4"
          >
            <div className={collapses ? "hidden gap-4 md:flex" : "contents"}>
              {items.map((item) => (
                <ItemButton key={item.label} item={item} compact />
              ))}
            </div>
            {register && (
              <a
                href={REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="plate"
              >
                Register Now
              </a>
            )}
            {collapses && (
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                className="plate plate-malai md:hidden"
              >
                {open ? (
                  <X aria-hidden="true" className="size-5" />
                ) : (
                  <Menu aria-hidden="true" className="size-5" />
                )}
              </button>
            )}
          </nav>
        </div>
      </div>
      <div aria-hidden="true" className="manjusha-strip" />

      {collapses && open && (
        <div className="topbar-menu absolute inset-x-0 top-full bg-katha md:hidden">
          <div className="topbar-menu-grid grid gap-3">
            {items.map((item) => (
              <ItemButton
                key={item.label}
                item={item}
                onDone={() => setOpen(false)}
              />
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
