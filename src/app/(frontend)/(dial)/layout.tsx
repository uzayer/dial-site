import type { Metadata } from 'next'
import { Geist, Geist_Mono, Mina } from 'next/font/google'
import { preload } from 'react-dom'
import './globals.css'
import { Navbar4 } from '@/components/dial/navbar4'
import { Footer18 } from '@/components/dial/footer18'
import { RevealObserver } from '@/components/dial/reveal-observer'
import { serverUrl } from '@/config/server'
import { getDial } from '@/lib/dial/data/get'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

// Fonts that never appear in the first viewport skip preload, so they do not
// compete with the hero's Fraunces and Geist for bandwidth on first load.
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  preload: false,
})

// Display serif for page and section titles, self-hosted with SOFT pinned at
// 50 (see the @font-face rules in globals.css). Only the roman latin file is
// preloaded here: it sets most pages' largest text. The italic (82 KB) sets
// only the home hero's focus areas, so the hero preloads it itself (see
// ResearchScrollHero); preloading it here made every other page download it
// unused. Bengali
// project names fall through to the Bengali face, so Project names like
// "স্যন্ধি" are set on purpose rather than in whatever the OS happens to have.
const frauncesRoman = '/fonts/fraunces-soft50-roman-latin.v1.woff2'

// Caveat, for margin notes and annotations only, is self-hosted at its one
// weight; see the @font-face rules in globals.css.

// Bengali in one face, Mina, behind every stack. Bengali subset only: the
// file loads only when Bengali glyphs are on the page, and Latin text never
// falls through to it.
const bengali = Mina({
  variable: '--font-bengali',
  weight: ['400', '700'],
  subsets: ['bengali'],
  preload: false,
})

// Runs before first paint so a stored dark preference never flashes light
// (lib/dial/theme.ts writes the same key), and flags that JavaScript runs, so
// scroll reveals only hide content when something will reveal it.
const themeScript = `document.documentElement.classList.add("js");var t;try{t=localStorage.getItem("dial-theme")}catch(e){}if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")`

export const metadata: Metadata = {
  metadataBase: new URL(serverUrl),
  title: {
    default: 'DIAL - Design Inclusion and Access Lab',
    template: '%s | DIAL',
  },
  description:
    'Human-computer interaction research from the Design Inclusion and Access Lab at North South University, Dhaka.',
}

// Pages are rendered once and cached (ISR) until the records they read change:
// Payload's change hooks revalidate the records' cache tag, which expires these
// pages with it (src/lib/dial/data/get.ts, src/plugins/revalidateDial.ts). The
// hour is a backstop for writes no hook sees, and bounds how long a value
// computed from today's date (active grants, years of research, the intake
// window) can lag. Pages whose first paint depends on the query string opt
// back into per-request rendering themselves.
export const revalidate = 3600

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { getNavData } = await getDial()
  preload(frauncesRoman, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })

  return (
    <html
      lang="en"
      // The theme script adds `dark` before hydration.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bengali.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        {/* First in the tab order, invisible until focused. tabIndex on <main>
            lets every browser move focus there, not just scroll. */}
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        {/* The wrapper is what sticks: it is the body's child, so it has the
            whole page to stick in. Above everything in the page, the home
            hero's panel included. */}
        <div data-site-nav-scope className="sticky top-0 z-40 text-foreground">
          <Navbar4 nav={getNavData()} />
        </div>
        <main id="main" tabIndex={-1} data-focus-target className="flex-1 outline-none">
          {children}
        </main>
        <Footer18 />
        <RevealObserver />
      </body>
    </html>
  )
}
