import { dehydrate, hydrate } from '@tanstack/vue-query'
import type { DehydratedState } from '@tanstack/vue-query'
import type { User } from '@supabase/supabase-js'

import { queryClient } from './query'

/**
 * What was last on the screens, kept on the device so the app can be read with
 * no connection after it has been closed.
 *
 * 1. It belongs to one account: another one signing in never sees it, and
 *    signing out removes it.
 * 2. It lives where the session lives, so "remember me" switched off on a shared
 *    computer means the entries go with the tab as well.
 * 3. It is a copy to read, not a queue: nothing typed offline is kept here.
 */
const KEY = 'kakei-kept-entries'
/** Raise it when the shape of a cached answer changes; the old copy is dropped. */
const VERSION = 1
/** Written by the kit's `setRememberMe`; the session follows the same choice. */
const REMEMBER_KEY = 'rei-remember'
/** Long enough to gather one screen's answers into a single write. */
const SETTLE_MS = 1000

interface Kept {
  version: number
  user: User
  state: DehydratedState
}

function store(): Storage {
  return localStorage.getItem(REMEMBER_KEY) === 'false' ? sessionStorage : localStorage
}

/**
 * Reads the kept copy.
 *
 * @returns The copy, or `null` when there is none that can be used.
 *
 * @example
 * ```ts
 * if (!navigator.onLine) user.value = readKept()?.user ?? null
 * ```
 */
export function readKept(): Kept | null {
  try {
    const kept = JSON.parse(store().getItem(KEY) ?? 'null') as Kept | null

    return kept?.version === VERSION && kept.user?.id ? kept : null
  } catch {
    return null
  }
}

/** Removes the kept copy. */
export function forgetKept(): void {
  try {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
  } catch {
    /* storage blocked: nothing was kept */
  }
}

/**
 * Puts the kept copy into the cache, if it is this account's.
 *
 * Everything restored counts as old, so each screen shows it at once and asks
 * the server again as soon as there is one.
 *
 * @param userId - Who is signed in.
 */
export function restoreKept(userId: string): void {
  const kept = readKept()
  if (!kept) return
  if (kept.user.id !== userId) return forgetKept()

  hydrate(queryClient, kept.state)
  void queryClient.invalidateQueries({ refetchType: 'none' })
}

/**
 * Writes the cache to the device whenever an answer arrives.
 *
 * @param currentUser - Who is signed in; nothing is written while nobody is.
 * @returns Stops it.
 *
 * @example
 * ```ts
 * keepEntries(() => user.value)
 * ```
 */
export function keepEntries(currentUser: () => User | null): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined

  function save() {
    clearTimeout(timer)
    timer = undefined
    const user = currentUser()
    if (!user) return

    const state = dehydrate(queryClient, { shouldDehydrateMutation: () => false })
    try {
      store().setItem(KEY, JSON.stringify({ version: VERSION, user, state } satisfies Kept))
    } catch {
      // Blocked, or over the quota: an old copy would pass for the current one.
      forgetKept()
    }
  }

  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'success') {
      timer ??= setTimeout(save, SETTLE_MS)
    }
  })
  const leave = () => {
    if (timer) save()
  }
  window.addEventListener('pagehide', leave)

  return () => {
    clearTimeout(timer)
    unsubscribe()
    window.removeEventListener('pagehide', leave)
  }
}
