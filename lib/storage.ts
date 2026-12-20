import { Platform } from "react-native"
import * as SecureStore from "expo-secure-store"

/**
 * Session storage: the device keychain on iOS/Android (expo-secure-store),
 * localStorage on web, where expo-secure-store has no implementation.
 */
const web = Platform.OS === "web"

export const storage = {
  getItem: async (key: string): Promise<string | null> =>
    web ? globalThis.localStorage?.getItem(key) ?? null : SecureStore.getItemAsync(key),
  setItem: async (key: string, value: string): Promise<void> =>
    web ? globalThis.localStorage?.setItem(key, value) : SecureStore.setItemAsync(key, value),
  deleteItem: async (key: string): Promise<void> =>
    web ? globalThis.localStorage?.removeItem(key) : SecureStore.deleteItemAsync(key),
}
