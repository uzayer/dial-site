import Link from 'next/link'

import { safeHref } from '@labkit/core/validation'
import { DialWordmark } from '@/components/dial/dial-logo'
import { cn } from '@/lib/utils'
import { getDial } from '@/lib/dial/data/get'

const SOCIAL_NAMES: Record<string, string> = {
  x: 'X / Twitter',
  linkedin: 'LinkedIn',
  github: 'GitHub',
  facebook: 'Facebook',
}

interface Footer18Props {
  className?: string
}

const Footer18 = async ({ className }: Footer18Props) => {
  const { labInfo } = await getDial()
  const columns = [
    {
      title: 'Research',
      links: [
        { name: 'Themes', href: '/research' },
        { name: 'Projects', href: '/projects' },
        { name: 'Publications', href: '/publications' },
        { name: 'Awards', href: '/awards' },
      ],
    },
    {
      title: 'People',
      links: [
        { name: 'The team', href: '/people' },
        { name: 'Alumni', href: '/people#alumni' },
        { name: 'Join the lab', href: '/join-us' },
      ],
    },
    {
      title: 'About',
      links: [
        { name: 'About DIAL', href: '/about' },
        { name: 'News', href: '/news' },
        { name: 'Contact', href: '/contact' },
        { name: 'Design system', href: '/design-system' },
      ],
    },
    {
      title: 'Socials',
      // Only the accounts LabInfo records; unknown platforms and unsafe URLs are skipped.
      links: (labInfo.socials ?? []).flatMap((social) => {
        const name = SOCIAL_NAMES[social.platform]
        const href = safeHref(social.url)
        return name && href ? [{ name, href }] : []
      }),
    },
  ].filter((column) => column.links.length > 0)

  return (
    <footer className={cn('overflow-hidden bg-background text-foreground', className)}>
      <div className="container pt-10 pb-12">
        <div className="border-t border-border pt-12 md:px-12 md:pt-20">
          <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
            <div className="lg:w-1/4">
              <p className="font-display text-2xl leading-tight text-balance">{labInfo.name}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                HCI research from Bangladesh.
                <br />
                North South University, Dhaka.
              </p>
            </div>
            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:w-2/3"
            >
              {columns.map((column) => (
                <div key={column.title}>
                  <p className="text-sm font-semibold">{column.title}</p>
                  <ul className="mt-4 flex flex-col gap-4">
                    {column.links.map((link) => {
                      const external = /^https?:\/\//.test(link.href)
                      return (
                        <li key={link.name}>
                          {external ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-sm leading-normal text-foreground/80 transition-colors hover:text-foreground"
                            >
                              {link.name}
                              <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                          ) : (
                            <Link
                              href={link.href}
                              className="block text-sm leading-normal text-foreground/80 transition-colors hover:text-foreground"
                            >
                              {link.name}
                            </Link>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>
        {/* Opacity sits on the whole mark, so its crossing strokes don't show. */}
        <Link
          href="/"
          aria-label="DIAL home"
          className="mt-16 block [mask-image:linear-gradient(to_bottom,transparent,black)] opacity-30 md:mt-24"
        >
          <DialWordmark className="w-full" />
        </Link>
        <div className="mt-8 flex flex-col gap-2 text-sm leading-normal text-muted-foreground md:mt-12 md:flex-row md:justify-between md:gap-8">
          <p>
            &copy; 2026 {labInfo.name}, {labInfo.institution}. All rights reserved.
          </p>
          <p className="shrink-0">
            made with{' '}
            <span role="img" aria-label="love">
              ❤️
            </span>{' '}
            by{' '}
            <a
              href="https://autana.works"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground/80 transition-colors hover:text-foreground"
            >
              autana.works
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export { Footer18 }
