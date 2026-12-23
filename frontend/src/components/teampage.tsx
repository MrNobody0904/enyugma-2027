import { useMemo, useState } from "react"
import { ArchFrame } from "@/components/ArchFrame"
import { TopBar } from "@/components/TopBar"

export type TeamDepartment =
  "Core" | "Technical" | "Design" | "Cultural" |  "Hospitality/accommodation"| "Content" | "Social Media"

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

const WALLS = {
  gold: "#c8321f",
  walnut: "#5a1420",
  bronze: "#0f7365",
} satisfies Record<NonNullable<TeamMember["frameTone"]>, string>

const DEPARTMENTS: Array<"All" | TeamDepartment> = [
  "All",
  "Core",
  "Technical",
  "Design",
  "Cultural",
  "Hospitality/accommodation",
  "Content",
  "Social Media"
]

const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: "1",
    name: "Param Preet Singh",
    role: "Fest Coordinator",
    department: "Core",
    photoUrl:
      "https://res.cloudinary.com/dgvb5dthj/image/upload/v1797883376/parampreet_singh.jpg",
    frameTone: "gold",
    socials: {
      email: "mailto:param.230102042@iiitbh.ac.in",
      linkedin: "https://www.linkedin.com/in/parampreet-singh-252782298",
      github: "#",
    },
  },
  {
    id: "2",
    name: "Yug Sharma",
    role: "General Secretary of Technical Board",
    department: "Technical",
    photoUrl:
      "https://res.cloudinary.com/dgvb5dthj/image/upload/v1797883375/yug.jpg",
    frameTone: "bronze",
    socials: {
      email: "mailto:gs.technical@iiitbh.ac.in",
      linkedin: "https://www.linkedin.com/in/yug-s-538a8a321/",
    },
  },
  {
    id: "3",
    name: "Suyash Shukla",
    role: "General Secretary of Cultural Board",
    department: "Cultural",
    photoUrl:
      "https://res.cloudinary.com/dgvb5dthj/image/upload/v1797883376/suyash.jpg",

    frameTone: "bronze",
    socials: {
      email: "mailto:suyash.240103112@iiitbh.ac.in",
      linkedin: "https://www.linkedin.com/in/thesuyashist",
      github: "#",
    },
  },
  {
    id: "4",
    name: "Devansh Choudhary",
    role: "Hospitalit/Accommodation Lead",
    department: "Hospitality/accommodation",
    photoUrl:
      "https://res.cloudinary.com/dgvb5dthj/image/upload/v1798015731/HABAlmirah.jpg",

    frameTone: "walnut",
    socials: {
      email: "mailto:gs.hab@iiitbh.ac.in",
      linkedin: "https://www.linkedin.com/in/21devansh02",
      github: "#",
    },    
  },
    {
    id: "5",
    name: "Naman Singh",
    role: "Content Team Lead",
    department: "Content",
    photoUrl:
      "https://res.cloudinary.com/dgvb5dthj/image/upload/v1798015736/naman.jpg",

    frameTone: "walnut",
    socials: {
      email: "mailto:gs.hab@iiitbh.ac.in",
      linkedin: "https://www.linkedin.com/in/21devansh02",
      github: "#",
    },    
  },
    {
    id: "6",
    name: "Aditya Kumar singh Dora",
    role: "Social Media Lead",
    department: "Social Media",
    photoUrl:
      "https://res.cloudinary.com/dgvb5dthj/image/upload/v1798015742/dora.jpg",

    frameTone: "walnut",
    socials: {
      email: "mailto:k.240101230@iiitbh.ac.in",
      linkedin: "https://www.linkedin.com/in/aditya-raj-kumar-dora-44145b322",
      github: "#",
    },    
  },
  {
    id: "7",
    name: "Yash Kumar",
    role: "DevC Lead",
    department: "Technical",
    photoUrl: "/images/yash-kumar.jpg",
    frameTone: "bronze",
    socials: {
      email: "mailto:yash.240101170@iiitbh.ac.in",
      linkedin: "https://www.linkedin.com/in/yash-kumar-1236a3395/",
    },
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
    <div className="min-h-[100svh] w-full bg-neel-deep bg-[url(/textures/retro/indigo-jaal.webp)] bg-[length:240px] text-malai">
      <TopBar
        navLabel="Main"
        register
        className="sticky top-0 z-30"
        items={[
          ...(onOpenEvents ? [{ label: "Events", onClick: onOpenEvents }] : []),
          ...(onReturnToGate ? [{ label: "Gate", onClick: onReturnToGate }] : []),
        ]}
      />

      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="signpaint text-6xl leading-[1.05] sm:text-7xl">
              Meet the team
            </h1>
            <p className="mt-3 max-w-md text-lg leading-snug">
              The builders, designers, curators and storytellers behind the
              fest.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter by department"
            className="flex max-w-sm flex-wrap gap-3 md:justify-end"
          >
            {DEPARTMENTS.map((dept) => {
              const isActive = dept === activeDept
              return (
                <button
                  key={dept}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveDept(dept)}
                  className={`plate ${isActive ? "" : "plate-malai"}`}
                >
                  {dept}
                </button>
              )
            })}
          </div>
        </div>

        {filtered.length === 0 && (
          <p className="mt-16 text-xl">
            No one is listed under {activeDept} yet. Choose All to see everyone.
          </p>
        )}

        <section
          aria-label="Team members"
          className="mt-12 grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((member, idx) => (
            <article key={member.id}>
              <ArchFrame
                wall={WALLS[member.frameTone ?? "gold"]}
                className="border-4 border-haldi"
              >
                <img
                  src={member.photoUrl}
                  alt={member.name}
                  loading={idx < 4 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </ArchFrame>

              <h2 className="mt-4 font-heading text-3xl leading-tight text-haldi">
                {member.name}
              </h2>
              <p className="text-lg leading-snug">{member.role}</p>

              {member.socials && (
                <ul className="mt-2 flex gap-5 font-bold">
                  {(
                    [
                      ["Email", member.socials.email],
                      ["LinkedIn", member.socials.linkedin],
                      ["GitHub", member.socials.github],
                    ] as const
                  )
                    .filter(([, href]) => href && href !== "#")
                    .map(([label, href]) => (
                      <li key={label}>
                        <a
                          href={href}
                          {...(href?.startsWith("http")
                            ? { target: "_blank", rel: "noreferrer" }
                            : {})}
                          aria-label={`${member.name} on ${label}`}
                          className="underline decoration-haldi decoration-2 underline-offset-4 hover:text-haldi"
                        >
                          {label}
                        </a>
                      </li>
                    ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}
