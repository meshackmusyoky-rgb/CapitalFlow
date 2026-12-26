import { useState } from 'react'
import { useLocation } from 'react-router-dom'

/** Search-box state that can be pre-filled from a `?q=` link (used by global search). */
export function useSeededQuery() {
  const { search } = useLocation()
  return useState(() => new URLSearchParams(search).get('q') ?? '')
}
