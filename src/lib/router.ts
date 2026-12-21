import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'journey' }
  | { name: 'unit'; id: number }
  | { name: 'final' }
  | { name: 'simulator'; preset?: string }
  | { name: 'sources' }
  | { name: 'about' }
  | { name: 'notfound' }

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const parts = path.split('/').filter(Boolean)
  const q = new URLSearchParams(query)
  switch (parts[0]) {
    case undefined:
      return { name: 'home' }
    case 'journey':
      return { name: 'journey' }
    case 'unit': {
      const id = Number(parts[1])
      return Number.isInteger(id) ? { name: 'unit', id } : { name: 'notfound' }
    }
    case 'final':
      return { name: 'final' }
    case 'simulator':
      return { name: 'simulator', preset: q.get('preset') ?? undefined }
    case 'sources':
      return { name: 'sources' }
    case 'about':
      return { name: 'about' }
    default:
      return { name: 'notfound' }
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const href = {
  home: '#/',
  journey: '#/journey',
  unit: (id: number) => `#/unit/${id}`,
  final: '#/final',
  simulator: (preset?: string) => (preset ? `#/simulator?preset=${preset}` : '#/simulator'),
  sources: '#/sources',
  about: '#/about',
}
