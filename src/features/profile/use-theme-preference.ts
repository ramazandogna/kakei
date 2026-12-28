import { computed } from 'vue'
import { useTheme } from 'rei-kit'
import type { ThemePreference } from 'rei-kit'

import { useUpdateProfile } from './profile.queries'

/**
 * The theme as a control edits it.
 *
 * Written to two places: the local singleton so the change is instant, and the
 * profile row so the next device agrees. Settings and the guide both bind to
 * this; setting only the singleton would be undone by the row on the next load.
 *
 * @returns A writable ref for a `v-model`.
 */
export function useThemePreference() {
  const theme = useTheme()
  const update = useUpdateProfile()

  return computed<ThemePreference>({
    get: () => theme.value,
    set: (next) => {
      theme.value = next
      update.mutate({ theme: next })
    },
  })
}
