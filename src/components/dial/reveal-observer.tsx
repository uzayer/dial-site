'use client'

import { useEffect } from 'react'

/**
 * Marks `[data-reveal]` elements with `data-revealed` the first time they come
 * into view, which lets CSS play their one-shot entrance (globals.css,
 * "Section reveal"). Re-scans on every DOM insertion (route
 * changes included), so no section is left hidden.
 */
export function RevealObserver() {
  useEffect(() => {
    const selector = '[data-reveal]:not([data-revealed])'
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          ;(entry.target as HTMLElement).dataset.revealed = ''
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -100px 0px' },
    )

    const observeTree = (root: ParentNode) => {
      if (root instanceof Element && root.matches(selector)) observer.observe(root)
      root.querySelectorAll(selector).forEach((element) => observer.observe(element))
    }

    observeTree(document)
    // Sections that mount later (Suspense boundaries, client-only branches)
    // would otherwise stay hidden. Coalesce insertions into one animation frame
    // so bulk DOM updates (such as clearing filters on a long list) do not run
    // querySelectorAll synchronously per node.
    const pending = new Set<Element>()
    let frame = 0
    const flush = () => {
      frame = 0
      for (const node of pending) {
        if (node.isConnected) observeTree(node)
      }
      pending.clear()
    }
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element) pending.add(node)
        }
      }
      if (pending.size > 0 && !frame) frame = requestAnimationFrame(flush)
    })
    mutations.observe(document.body, { childList: true, subtree: true })

    // Keyboard focus can land on a link in a section that has not revealed
    // yet (inside the observer's bottom margin, or jumped to in one move), and
    // an opacity-0 link with focus is invisible focus. Reveal it on focus.
    const revealFocused = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return
      // Every enclosing section, in case reveals are nested.
      let section = event.target.closest<HTMLElement>(selector)
      while (section) {
        section.dataset.revealed = ''
        observer.unobserve(section)
        section = section.parentElement?.closest<HTMLElement>(selector) ?? null
      }
    }
    document.addEventListener('focusin', revealFocused)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      pending.clear()
      observer.disconnect()
      mutations.disconnect()
      document.removeEventListener('focusin', revealFocused)
    }
  }, [])

  return null
}
