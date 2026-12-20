import { Platform } from "react-native"
import * as SecureStore from "expo-secure-store"

/**
 * Session storage: the device keychain on iOS/Android (expo-secure-store).
 *
 * On web, expo-secure-store has no implementation. We use sessionStorage so the
 * token is dropped when the tab closes and is never shared across tabs. It is still
 * readable by script on the page; a production web build should move to an
 * HttpOnly, Secure, SameSite cookie set by the backend instead.
 */
const web = Platform.OS === "web"
const webStore = () => globalThis.sessionStorage

// An earlier build kept the session in localStorage. Clear any copy it left behind
// so the token does not outlive a sign-out.
if (web) {
  for (const key of ["token", "user"]) globalThis.localStorage?.removeItem(key)
}

export const storage = {
  getItem: async (key: string): Promise<string | null> =>
    web ? webStore()?.getItem(key) ?? null : SecureStore.getItemAsync(key),
  setItem: async (key: string, value: string): Promise<void> =>
    web ? webStore()?.setItem(key, value) : SecureStore.setItemAsync(key, value),
  deleteItem: async (key: string): Promise<void> =>
    web ? webStore()?.removeItem(key) : SecureStore.deleteItemAsync(key),
}
