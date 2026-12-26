import { useCallback, useState } from 'react'

/** A Set of string ids persisted to localStorage (e.g. dismissed or read alerts). */
export function usePersistentSet(storageKey: string) {
  const [ids, setIds] = useState<Set<string>>(() => {
    try {
      const stored = window.localStorage.getItem(storageKey)
      return new Set<string>(stored ? (JSON.parse(stored) as string[]) : [])
    } catch {
      return new Set<string>()
    }
  })

  const commit = useCallback(
    (next: Set<string>) => {
      setIds(next)
      try {
        window.localStorage.setItem(storageKey, JSON.stringify([...next]))
      } catch {
        // Keep working in memory if storage is unavailable.
      }
    },
    [storageKey],
  )

  const add = useCallback(
    (values: string[]) => commit(new Set([...ids, ...values])),
    [commit, ids],
  )
  const remove = useCallback(
    (value: string) => {
      const next = new Set(ids)
      next.delete(value)
      commit(next)
    },
    [commit, ids],
  )

  return { ids, add, remove }
}
