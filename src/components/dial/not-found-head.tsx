'use client'

import { useLayoutEffect } from 'react'

import { applyTheme } from '@/lib/dial/theme'

/**
 * Puts back what an unmatched URL loses. Next renders that page in the browser
 * rather than on the server, so the layout's <head> script never runs (the
 * saved theme is ignored) and this segment's metadata is not applied (the tab
 * shows the home page's title).
 */
export function NotFoundHead({ title }: { title: string }) {
  useLayoutEffect(() => {
    document.title = title
    document.documentElement.classList.add('js')
    applyTheme()
  }, [title])
  return null
}
