import type { User } from '@supabase/supabase-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { forgetKept, keepEntries, readKept, restoreKept } from '../kept-entries'
import { queryClient } from '../query'

/**
 * One person's money, written to a device. What matters most is when it is
 * *not* there: after signing out, for somebody else, on a shared computer.
 */
const deniz = { id: 'deniz' } as User
const KEY = ['transactions', 'recent']
const rows = [{ id: 't1', amount_minor: 960 }]

let stop: (() => void) | undefined

/** An answer arrives and is written down. */
function see(user: User | null = deniz) {
  stop = keepEntries(() => user)
  queryClient.setQueryData(KEY, rows)
  vi.advanceTimersByTime(1500)
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  sessionStorage.clear()
  queryClient.clear()
})
afterEach(() => {
  stop?.()
  vi.useRealTimers()
})

describe('kept entries', () => {
  it('come back after the app was closed', () => {
    see()
    queryClient.clear()
    restoreKept('deniz')

    expect(queryClient.getQueryData(KEY)).toEqual(rows)
  })

  it('count as old, so the server is asked again', () => {
    see()
    queryClient.clear()
    restoreKept('deniz')

    expect(queryClient.getQueryState(KEY)?.isInvalidated).toBe(true)
  })

  it('are removed, not shown, when another account signs in', () => {
    see()
    queryClient.clear()
    restoreKept('someone-else')

    expect(queryClient.getQueryData(KEY)).toBeUndefined()
    expect(readKept()).toBeNull()
  })

  it('are gone after forgetting them', () => {
    see()
    forgetKept()

    expect(localStorage).toHaveLength(0)
    expect(sessionStorage).toHaveLength(0)
  })

  it('are not written while nobody is signed in', () => {
    see(null)

    expect(readKept()).toBeNull()
  })

  it('leave with the tab when the session does', () => {
    localStorage.setItem('rei-remember', 'false')
    see()

    expect(localStorage.getItem('kakei-kept-entries')).toBeNull()
    expect(sessionStorage.getItem('kakei-kept-entries')).not.toBeNull()
  })

  it('ignore a copy that cannot be read', () => {
    localStorage.setItem('kakei-kept-entries', '{"version":0}')
    expect(readKept()).toBeNull()

    localStorage.setItem('kakei-kept-entries', 'not json')
    expect(readKept()).toBeNull()
  })
})
