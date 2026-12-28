import { defineStore } from 'pinia'
import { computed, shallowRef, ref } from 'vue'

import { setRememberMe, supabase } from '@/shared/lib/supabase'

import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import type { User } from '@supabase/supabase-js'

import { forgetKept, keepEntries, readKept, restoreKept } from '@/app/providers/kept-entries'
import { queryClient } from '@/app/providers/query'
import { activeLocale } from '@/shared/i18n'
import { clearOAuthReturn, readOAuthReturn } from './oauth-return'

/**
 * Where Supabase sends the browser back to: the app, not the domain's root.
 *
 * Has to be listed under Redirect URLs in the Supabase dashboard; an unlisted
 * address silently falls back to the project's Site URL.
 */
const appUrl = () => new URL(import.meta.env.BASE_URL, window.location.origin).href

export const useAuthStore = defineStore('auth', () => {
  const user = shallowRef<User | null>(null)
  const isReady = ref(false)
  const isAuthenticated = computed(() => user.value !== null)

  /**
   * Why the last redirect back from a provider did not produce a session.
   *
   * A message key, shown by LoginView. Without it a rejected OAuth return is
   * indistinguishable from never having signed in: `getSession()` reports no
   * session and no error of its own, so the router quietly sends the user back
   * to the sign-in screen with nothing to go on.
   */
  const oauthError = ref('')

  let initialized = false

  /**
   * Who is signed in, also when there is no connection to ask.
   *
   * An access token lives an hour, and renewing one offline fails only after
   * half a minute of retries. The session itself is still good, so offline the
   * account is taken from the entries kept on the device.
   */
  async function currentUser(): Promise<User | null> {
    const kept = readKept()
    if (kept && !navigator.onLine) return kept.user

    const { data, error } = await supabase.auth.getSession()
    if (error && kept && isAuthRetryableFetchError(error)) return kept.user
    if (error) throw error

    return data.session?.user ?? null
  }

  /** One account's entries, off the screen and off the device. */
  function forgetEntries() {
    queryClient.clear()
    forgetKept()
  }

  async function init() {
    if (initialized) return
    initialized = true

    // Read before `getSession()`: on success `auth-js` consumes the fragment,
    // so afterwards there is nothing left to tell us a return even happened.
    const returned = readOAuthReturn()

    try {
      user.value = await currentUser()

      if (returned.kind !== 'none' && user.value === null) {
        oauthError.value =
          returned.kind === 'error' && returned.description
            ? returned.description
            : 'authError.oauthFailed'
      }

      if (user.value) restoreKept(user.value.id)
      keepEntries(() => user.value)

      supabase.auth.onAuthStateChange((event, session) => {
        // An expired token that cannot be renewed yet also reports no session.
        // Only a real sign-out, here or in another tab, ends one.
        if (!session && event !== 'SIGNED_OUT') return
        if (user.value && user.value.id !== session?.user.id) forgetEntries()

        user.value = session?.user ?? null
        if (session) oauthError.value = ''
      })
    } finally {
      // Whatever happened, the tokens do not stay in the address bar. On the
      // happy path auth-js has already removed them; this is the other path.
      clearOAuthReturn()
      isReady.value = true
    }
  }

  /**
   * Creates the account, carrying the active language into the database.
   *
   * The signup trigger seeds a set of preset categories, and it runs before the
   * app has ever spoken to Postgres — so the language has to arrive as user
   * metadata or the seed can only be in English. Google sign-in has no such
   * hook, and falls back to English by design.
   */
  async function signUp(
    email: string,
    password: string,
  ): Promise<{ needsEmailConfirmation: boolean }> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { locale: activeLocale.value }, emailRedirectTo: appUrl() },
    })
    if (error) throw error

    if (data.session) user.value = data.session.user

    return { needsEmailConfirmation: data.session === null }
  }

  async function signIn(email: string, password: string, remember = true) {
    setRememberMe(remember)

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  /**
   * Starts the Google redirect flow.
   *
   * Resolves when the browser is about to navigate away, so callers should not
   * expect a session on return — the app reloads and `init()` picks it up.
   */
  async function signInWithGoogle(remember = true) {
    setRememberMe(remember)

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: appUrl() },
    })

    if (error) throw error
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    user.value = null
    forgetEntries()
  }

  return {
    user,
    isReady,
    isAuthenticated,
    oauthError,
    init,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
  }
})
