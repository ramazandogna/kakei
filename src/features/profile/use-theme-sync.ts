import { useTheme } from 'rei-kit'
import { computed, watch } from 'vue'
import { useThemeSync as adoptStoredTheme } from 'rei-kit/app'

import { useProfile, useUpdateProfile } from './profile.queries'
import { useAuthStore } from '@/features/auth/auth.store'

/** Left by the landing site when a theme is chosen there. */
const CHOSEN_ON_SITE = 'kakei-theme-chosen'

function takeChosenOnSite(): boolean {
  try {
    const chosen = localStorage.getItem(CHOSEN_ON_SITE) !== null
    localStorage.removeItem(CHOSEN_ON_SITE)

    return chosen
  } catch {
    return false
  }
}

/**
 * Adopts the theme stored on the account.
 *
 * The *once* is the whole of it, and it is the kit's now (rei-kit 0.13.0):
 * running at the root rather than on the settings screen, and never adopting
 * twice so a refetch cannot undo a choice the user just made. Hibi had the
 * same thirty-five lines.
 *
 * What stays here is where the value comes from, and the one case that runs the
 * other way: a theme just chosen on the landing site is newer than the account's,
 * so it is saved there instead of being undone by it.
 */
export function useThemeSync() {
  const auth = useAuthStore()
  const { data: profile } = useProfile(() => auth.isAuthenticated)

  if (!takeChosenOnSite()) {
    adoptStoredTheme(computed(() => profile.value?.theme))
    return
  }

  const theme = useTheme()
  const { mutate } = useUpdateProfile()
  const stop = watch(
    () => profile.value?.theme,
    (stored) => {
      if (!stored) return
      if (stored !== theme.value) mutate({ theme: theme.value })
      queueMicrotask(() => stop())
    },
    { immediate: true },
  )
}
