// The visitor's light or dark choice. Nothing is stored while they follow their
// system's setting. The <head> script in layout.tsx repeats `applyTheme` inline,
// because it has to run before first paint.

const STORAGE_KEY = 'dial-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function storedTheme(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked; the system's setting decides.
    return null
  }
}

/** Shows the stored theme, or the system's where none is stored. */
export function applyTheme() {
  const stored = storedTheme()
  const dark = stored ? stored === 'dark' : matchMedia(DARK_QUERY).matches
  document.documentElement.classList.toggle('dark', dark)
}

/** Shows `dark` or light. Choosing what the system already shows goes back to following it. */
export function chooseTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
  try {
    if (dark === matchMedia(DARK_QUERY).matches) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {
    // Storage can be blocked; the choice lasts until the next page load.
  }
}

/** Keeps the page in step with other tabs and with the system's setting. */
export function followThemeChanges() {
  const system = matchMedia(DARK_QUERY)
  window.addEventListener('storage', applyTheme)
  system.addEventListener('change', applyTheme)
  return () => {
    window.removeEventListener('storage', applyTheme)
    system.removeEventListener('change', applyTheme)
  }
}
