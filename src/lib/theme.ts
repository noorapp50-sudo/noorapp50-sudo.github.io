// Light / dark / auto theme + the five display sizes, both remembered on the device.
const THEME_KEY = 'attendance-theme'
const SIZE_KEY = 'attendance-size-v2'
export type Theme = 'light' | 'dark' | 'auto'
export type Size = 'xs' | 's' | 'm' | 'l' | 'xl'

const SIZES: Record<Size, string> = { xs: '0.78', s: '0.83', m: '0.88', l: '1', xl: '1.14' }

export function getTheme(): Theme {
  const t = localStorage.getItem(THEME_KEY)
  return t === 'light' || t === 'dark' || t === 'auto' ? t : 'auto'
}

export function setTheme(t: Theme): void {
  localStorage.setItem(THEME_KEY, t)
  applyTheme()
}

export function applyTheme(): void {
  const t = getTheme()
  const dark = t === 'dark' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0b1424' : '#0f2247')
}

export function watchTheme(): void {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getTheme() === 'auto') applyTheme()
  })
}

export function getSize(): Size {
  const v = localStorage.getItem(SIZE_KEY)
  if (v === 'xs' || v === 's' || v === 'm' || v === 'l' || v === 'xl') return v
  const old = localStorage.getItem('attendance-size')
  const migrated: Size = old === 's' ? 'm' : old === 'm' ? 'l' : old === 'l' || old === 'xl' ? 'xl' : 'm'
  localStorage.setItem(SIZE_KEY, migrated)
  return migrated
}

export function setSize(v: Size): void {
  localStorage.setItem(SIZE_KEY, v)
  applySize()
}

export function applySize(): void {
  const zoom = SIZES[getSize()]
  document.documentElement.style.zoom = zoom
  document.documentElement.style.setProperty('--zoom', zoom)
}
