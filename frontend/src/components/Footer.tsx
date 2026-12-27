import { FOOTER_LINKS, REGISTER_URL } from "@/data/exhibition"

interface FooterProps {
  onReturnToGate?: () => void
  onOpenEvents?: () => void
  onOpenTeam?: () => void
}

interface FooterLinkItem {
  label: string
  onClick?: () => void
  href?: string
}

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: FOOTER_LINKS.instagram,
    icon: "/assets/footer/instagram.svg",
  },
  {
    label: "YouTube",
    href: FOOTER_LINKS.youtube,
    icon: "/assets/footer/youtube.svg",
  },
  {
    label: "LinkedIn",
    href: FOOTER_LINKS.linkedin,
    icon: "/assets/footer/linkedin.svg",
  },
  {
    label: "Email",
    href: FOOTER_LINKS.email,
    icon: "/assets/footer/email.svg",
  },
] as const

const LINK_CLASS =
  "inline-flex min-h-[38px] w-full items-center gap-[9px] text-[18px] leading-6 text-malai whitespace-nowrap transition-colors duration-150 hover:text-haldi focus-visible:text-haldi motion-reduce:transition-none"

function FooterLink({ item }: { item: FooterLinkItem }) {
  const diamond = (
    <img
      src="/assets/footer/marigold-diamond.svg"
      alt=""
      width={8}
      height={8}
      className="size-2 shrink-0"
    />
  )

  if (item.onClick) {
    return (
      <button type="button" onClick={item.onClick} className={LINK_CLASS}>
        {diamond}
        <span>{item.label}</span>
      </button>
    )
  }

  if (item.href) {
    const external = item.href.startsWith("http")
    return (
      <a
        href={item.href}
        {...(external
          ? { target: "_blank", rel: "noopener noreferrer" }
          : undefined)}
        className={LINK_CLASS}
      >
        {diamond}
        <span>{item.label}</span>
      </a>
    )
  }

  return (
    <span
      aria-disabled="true"
      title="Coming soon"
      className="inline-flex min-h-[38px] w-full items-center gap-[9px] text-[18px] leading-6 whitespace-nowrap text-malai"
    >
      {diamond}
      <span>{item.label}</span>
    </span>
  )
}

export function Footer({
  onReturnToGate,
  onOpenEvents,
  onOpenTeam,
}: FooterProps) {
  const navigateLinks: FooterLinkItem[] = [
    { label: "The Gate", onClick: onReturnToGate },
    { label: "Events", onClick: onOpenEvents },
    { label: "Team", onClick: onOpenTeam },
    { label: "Schedule", href: FOOTER_LINKS.schedule || undefined },
  ]

  const connectLinks: FooterLinkItem[] = [
    { label: "Contact Us", href: FOOTER_LINKS.contact },
    { label: "Sponsorship", href: FOOTER_LINKS.sponsorship },
  ]

  return (
    <footer className="w-full bg-katha text-malai">
      {/* Hand-painted diamond snake-chain border (seamless 24x16 repeating tile covers any viewport width) */}
      <div
        aria-hidden="true"
        className="h-4 w-full bg-katha-deep bg-[url('/assets/footer/snake-chain-tile.svg')] bg-left bg-repeat-x"
      />

      {/* Main footer grid: fluid xl padding/gap hits exact Figma 72px/52px at 1440px while staying spacious at 1280px */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start gap-7 px-[26px] pt-8 pb-9 md:px-10 xl:flex-row xl:gap-[clamp(2rem,7.5vw_-_3.5rem,3.25rem)] xl:px-[clamp(2.5rem,20vw_-_13.5rem,4.5rem)] xl:py-[52px]">
        {/* Column 1: Festival identity */}
        <div className="flex w-full min-w-0 flex-col items-start gap-3 xl:flex-1 xl:gap-[14px]">
          <div className="inline-flex items-center gap-[7px] rounded-[4px] border-2 border-katha-deep bg-mor px-2.5 py-[3px] shadow-[3px_3px_0_#35090f]">
            <img
              src="/assets/footer/painted-star.svg"
              alt=""
              width={10}
              height={10}
              className="size-[10px] shrink-0"
            />
            <span className="text-[12px] leading-4 font-semibold tracking-[1.35px] whitespace-nowrap text-malai">
              IIIT BHAGALPUR PRESENTS
            </span>
          </div>

          <div className="flex w-full flex-col items-start gap-[5px] xl:gap-[6px]">
            <p className="font-heading text-[clamp(2.25rem,10.5vw,2.625rem)] leading-[48px] tracking-[-0.8px] whitespace-nowrap text-haldi [text-shadow:3px_3px_0_#c8321f] sm:text-[3.5rem] sm:leading-[1.09] xl:text-[clamp(3.5rem,5.28vw,4.75rem)] xl:leading-[1.092] xl:tracking-[-1.6px] xl:[text-shadow:4px_4px_0_#c8321f]">
              ENYUGMA 2027
            </p>
            <p className="text-[15px] leading-[22px] font-semibold text-malai xl:text-[18px] xl:leading-[26px]">
              Annual Techno-Cultural Fest
              <span className="xl:hidden"> • IIIT Bhagalpur, Bihar</span>
            </p>
          </div>

          <p className="text-[16px] leading-[23px] text-malai xl:text-[18px] xl:leading-[25px]">
            Where technology takes the stage,
            <br />
            and culture steals the show.
          </p>

          <img
            src="/assets/footer/diamond-flourish.svg"
            alt=""
            width={130}
            height={12}
            className="h-3 w-[130px] shrink-0"
          />
        </div>

        {/* Navigation + registration group: stacked on mobile, side-by-side on tablet/laptop, inline on desktop */}
        <div className="flex w-full flex-col items-start gap-7 md:flex-row md:justify-between md:gap-10 xl:w-auto xl:shrink-0 xl:gap-[clamp(2rem,7.5vw_-_3.5rem,3.25rem)]">
          {/* Column 2: Navigation groups */}
          <nav
            aria-label="Footer navigation"
            className="flex w-full items-start gap-[18px] md:w-[340px] md:shrink-0 md:gap-8 xl:w-[360px]"
          >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px] xl:gap-[10px]">
              <h2 className="font-heading text-[25px] leading-8 whitespace-nowrap text-haldi">
                Navigate
              </h2>
              <ul className="flex w-full flex-col gap-[3px] xl:gap-0">
                {navigateLinks.map((item) => (
                  <li key={item.label}>
                    <FooterLink item={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px] xl:gap-[10px]">
              <h2 className="font-heading text-[25px] leading-8 whitespace-nowrap text-haldi">
                Connect
              </h2>
              <ul className="flex w-full flex-col gap-[3px] xl:gap-0">
                {connectLinks.map((item) => (
                  <li key={item.label}>
                    <FooterLink item={item} />
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {/* Column 3: Registration and social links */}
          <div className="flex w-full flex-col items-start gap-3 md:w-[246px] md:shrink-0">
            <h2 className="font-heading text-[25px] leading-8 whitespace-nowrap text-haldi">
              Join the fest
            </h2>

            <a
              href={REGISTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="plate min-h-[54px] w-full justify-between pr-[15px] pl-4 text-[21px] leading-7"
            >
              <span>Register Now</span>
              <img
                src="/assets/footer/right-arrow.svg"
                alt=""
                width={22}
                height={22}
                className="size-[22px] shrink-0"
              />
            </a>

            <div className="flex flex-col items-start gap-[7px] pt-[6px]">
              <p className="text-[12px] leading-4 font-semibold tracking-[1.25px] whitespace-nowrap text-malai">
                FIND US ONLINE
              </p>
              <ul className="flex items-start gap-[10px]">
                {SOCIAL_LINKS.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      {...(social.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : undefined)}
                      aria-label={social.label}
                      className="plate plate-malai size-12 min-h-0 p-0"
                    >
                      <img
                        src={social.icon}
                        alt=""
                        width={22}
                        height={22}
                        className="size-[22px] shrink-0"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom ticket stub */}
      <div className="w-full bg-katha-deep">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[15px] px-[26px] pb-[23px] md:px-10 xl:gap-[17px] xl:px-[clamp(2.5rem,20vw_-_13.5rem,4.5rem)] xl:pb-[22px]">
          <div
            aria-hidden="true"
            className="h-px w-full bg-[url('/assets/footer/ticket-perforation.svg')] bg-left bg-repeat-x"
          />
          <div className="flex flex-col gap-0.5 text-[15px] leading-5 text-malai sm:flex-row sm:items-start sm:justify-between">
            <p>© 2027 Enyugma, IIIT Bhagalpur</p>
            <p>Sabour, Bhagalpur • Bihar 813210</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
