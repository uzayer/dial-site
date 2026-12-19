'use client'

import { useLayoutEffect } from 'react'

/**
 * Puts back what an unmatched URL loses. Next renders that page in the browser
 * rather than on the server, so the layout's <head> script never runs (the
 * saved theme is ignored) and this segment's metadata is not applied (the tab
 * shows the home page's title).
 */
export function NotFoundHead({ title }: { title: string }) {
  useLayoutEffect(() => {
    document.title = title
    const root = document.documentElement.classList
    root.add('js')
    try {
      const saved = localStorage.getItem('dial-theme')
      const dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
      root.toggle('dark', dark)
    } catch {
      // Storage can be blocked; the page stays light.
    }
  }, [title])
  return null
}
