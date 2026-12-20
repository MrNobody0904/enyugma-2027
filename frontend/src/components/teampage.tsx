import { useMemo, useState } from "react"
import { ArrowLeft, Code2,  Mail } from "lucide-react"

export type TeamDepartment =
  | "Core"
  | "Tech"
  | "Design"
  | "Cultural"
  | "PR & Ops"

export interface TeamMember {
  id: string
  name: string
  role: string
  department: TeamDepartment
  photoUrl: string
  frameTone?: "gold" | "walnut" | "bronze"
  bio?: string
  socials?: {
    email?: string
    linkedin?: string
    github?: string
  }
}

interface TeamPageProps {
  members?: TeamMember[]
  onReturnToGate?: () => void
  onOpenEvents?: () => void
}

const FRAME_STYLES: Record<NonNullable<TeamMember["frameTone"]>, string> = {
  gold: "border-[#b59763]/70 bg-[#1a140d] shadow-[inset_0_0_0_1px_rgba(201,173,116,0.22)]",
  walnut:
    "border-[#5e3422]/80 bg-[#140c08] shadow-[inset_0_0_0_1px_rgba(140,88,60,0.2)]",
  bronze:
    "border-[#7c5d3b]/75 bg-[#16100a] shadow-[inset_0_0_0_1px_rgba(181,151,99,0.18)]",
}

const DEPARTMENTS: Array<"All" | TeamDepartment> = [
  "All",
  "Core",
  "Tech",
  "Design",
  "Cultural",
  "PR & Ops",
]

const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: "1",
    name: "Aarav Sharma",
    role: "Festival Coordinator",
    department: "Core",
    photoUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=640&q=80",
    frameTone: "gold",
    socials: { email: "mailto:team@enyugma.in", linkedin: "#", github: "#" },
  },
  {
    id: "2",
    name: "Ananya Verma",
    role: "Co-Coordinator",
    department: "Core",
    photoUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=640&q=80",
    frameTone: "bronze",
    socials: { email: "mailto:team@enyugma.in", linkedin: "#" },
  },
  {
    id: "3",
    name: "Rohan Mehta",
    role: "Web & WebGL Lead",
    department: "Tech",
    photoUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=640&q=80",
    frameTone: "walnut",
    socials: { email: "mailto:team@enyugma.in", linkedin: "#", github: "#" },
  },
  {
    id: "4",
    name: "Priya Nair",
    role: "Creative & UI Lead",
    department: "Design",
    photoUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=640&q=80",
    frameTone: "gold",
    socials: { email: "mailto:team@enyugma.in", linkedin: "#" },
  },
  {
    id: "5",
    name: "Kabir Singh",
    role: "Stage & Cultural Head",
    department: "Cultural",
    photoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=640&q=80",
    frameTone: "bronze",
    socials: { email: "mailto:team@enyugma.in", linkedin: "#" },
  },
  {
    id: "6",
    name: "Meera Iyer",
    role: "Sponsorship & PR Lead",
    department: "PR & Ops",
    photoUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=640&q=80",
    frameTone: "walnut",
    socials: { email: "mailto:team@enyugma.in", linkedin: "#" },
  },
  {
    id: "7",
    name: "Dev Patel",
    role: "Frontend Developer",
    department: "Tech",
    photoUrl:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=640&q=80",
    frameTone: "gold",
    socials: { email: "mailto:team@enyugma.in", github: "#" },
  },
  {
    id: "8",
    name: "Sanya Kapoor",
    role: "Brand & Visual Designer",
    department: "Design",
    photoUrl:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=640&q=80",
    frameTone: "bronze",
    socials: { email: "mailto:team@enyugma.in", linkedin: "#" },
  },
]

export function TeamPage({
  members = DEFAULT_MEMBERS,
  onReturnToGate,
  onOpenEvents,
}: TeamPageProps) {
  const [activeDept, setActiveDept] = useState<"All" | TeamDepartment>("All")

  const filtered = useMemo(() => {
    if (activeDept === "All") return members
    return members.filter((m) => m.department === activeDept)
  }, [activeDept, members])

  return (
    <div className="min-h-[100svh] w-full bg-[#050403] text-[#e7dcc1] selection:bg-amber-400/30 selection:text-amber-100">
      {/* Subtle warm radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(201,173,116,0.11)_0%,transparent_52%),radial-gradient(circle_at_85%_80%,rgba(124,93,59,0.08)_0%,transparent_45%)]"
      />

      {/* Minimal Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#e7dcc1]/10 bg-[#050403]/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {onReturnToGate && (
              <button
                type="button"
                onClick={onReturnToGate}
                aria-label="Return to gate"
                className="group inline-flex cursor-pointer items-center gap-1.5 py-1 text-[11px] leading-none font-medium tracking-[0.18em] text-[#b4a78a] uppercase transition-colors hover:text-amber-200"
              >
                <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                <span className="hidden sm:inline">Gate</span>
              </button>
            )}

            {onReturnToGate && (
              <span className="hidden h-3 w-px bg-[#e7dcc1]/20 sm:inline-block" />
            )}

            <span className="inline-flex shrink-0 items-center font-heading text-xs leading-none font-semibold tracking-[0.22em] text-amber-300 uppercase sm:text-[13px]">
              <span>EN</span>
              <span className="font-kashi translate-y-[0.08em] px-[0.04em] text-[1.15em] leading-none font-bold">
                युग
              </span>
              <span>MA</span>
            </span>
          </div>

          <nav
            aria-label="Team page navigation"
            className="flex shrink-0 items-center gap-6 sm:gap-8"
          >
            {onOpenEvents && (
              <button
                type="button"
                onClick={onOpenEvents}
                className="group relative cursor-pointer py-1 text-[11px] leading-none font-medium tracking-[0.2em] text-[#e7dcc1] uppercase transition-colors hover:text-amber-200"
              >
                Events
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-amber-300 transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
              </button>
            )}
            <span className="relative py-1 text-[11px] leading-none font-medium tracking-[0.2em] text-amber-300 uppercase">
              Team
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-px w-full bg-amber-300"
              />
            </span>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-8 sm:py-16 md:py-20">
        {/* Editorial Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[10px] tracking-[0.3em] text-[#c9ad74] uppercase sm:text-[11px]">
            IIIT Bhagalpur · Annual Techno-Cultural Fest
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-[0.14em] text-[#e7dcc1] uppercase sm:text-5xl">
            Meet The{" "}
            <span className="bg-linear-to-b from-amber-300 via-amber-500 to-amber-800 bg-clip-text text-transparent">
              Team
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#b4a78a] sm:text-base">
            The builders, designers, curators, and storytellers behind the
            haveli threshold.
          </p>
        </section>

        {/* Department Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter team by department"
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-b border-[#e7dcc1]/14 py-3.5 sm:mt-14"
        >
          {DEPARTMENTS.map((dept) => {
            const isActive = dept === activeDept
            return (
              <button
                key={dept}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveDept(dept)}
                className={`group relative cursor-pointer pb-1 font-mono text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  isActive
                    ? "text-amber-300"
                    : "text-[#9e9278] hover:text-[#e7dcc1]"
                }`}
              >
                {dept}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 h-px w-full origin-left bg-amber-300 transition-transform duration-300 ease-out ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </button>
            )
          })}
        </div>

        {/* Team Count */}
        <div className="mt-6 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#9e9278] uppercase">
          <span>{activeDept === "All" ? "Full Roster" : activeDept}</span>
          <span className="tabular-nums">
            Showing {String(filtered.length).padStart(2, "0")} of{" "}
            {String(members.length).padStart(2, "0")}
          </span>
        </div>

        {/* Framed Portrait Grid */}
        <section
          aria-label="Team members"
          className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filtered.map((member, idx) => {
            const tone = member.frameTone ?? "gold"
            return (
              <article
                key={member.id}
                className="group flex flex-col border border-[#e7dcc1]/12 bg-[#0b0907]/90 p-3 transition-colors duration-300 hover:border-[#c9ad74]/50"
              >
                {/* Framed Portrait */}
                <div
                  className={`relative aspect-[3/4] w-full overflow-hidden border-[6px] p-1 ${FRAME_STYLES[tone]}`}
                >
                  <img
                    src={member.photoUrl}
                    alt={`${member.name} — ${member.role}`}
                    loading={idx < 4 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-2 left-2.5 font-mono text-[9px] tracking-[0.2em] text-amber-200/90 uppercase">
                    {member.department}
                  </span>
                </div>

                {/* Member Details */}
                <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3 px-0.5">
                  <div>
                    <h2 className="font-heading text-base font-medium tracking-[0.1em] text-[#e7dcc1] uppercase">
                      {member.name}
                    </h2>
                    <p className="mt-0.5 font-mono text-[11px] tracking-[0.06em] text-[#b4a78a]">
                      {member.role}
                    </p>
                  </div>

                  {member.socials && (
                    <div className="flex items-center gap-3 border-t border-[#e7dcc1]/10 pt-2.5 text-[#9e9278]">
                      {member.socials.email && (
                        <a
                          href={member.socials.email}
                          aria-label={`Email ${member.name}`}
                          className="transition-colors hover:text-amber-300"
                        >
                          <Mail className="size-3.5" />
                        </a>
                      )}
                      {member.socials.linkedin && (
                        <a
                          href={member.socials.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${member.name} on LinkedIn`}
                          className="transition-colors hover:text-amber-300"
                        >
                          {/* <Linkedin className="size-3.5" /> */}
                          Linkedin
                        </a>
                      )}
                      {member.socials.github && (
                        <a
                          href={member.socials.github}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${member.name} on GitHub`}
                          className="transition-colors hover:text-amber-300"
                        >
                          <Code2 className="size-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      </main>
    </div>
  )
}
