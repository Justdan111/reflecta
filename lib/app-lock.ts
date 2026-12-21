import { Platform } from "react-native"
import * as LocalAuthentication from "expo-local-authentication"
import { storage } from "./storage"

const KEY = "pref.appLock"

// Read once at startup and kept in step by setAppLock, so the lock screen can check it synchronously.
let enabled = false
let loaded: Promise<boolean> | null = null

export function loadAppLock(): Promise<boolean> {
  loaded ??= storage.getItem(KEY).then((v) => (enabled = v === "1"))
  return loaded
}

export function isAppLockOn(): boolean {
  return enabled
}

export async function setAppLock(on: boolean): Promise<void> {
  enabled = on
  loaded = Promise.resolve(on)
  if (on) await storage.setItem(KEY, "1")
  else await storage.deleteItem(KEY)
}

/** What to call the device's biometrics ("Face ID", "Fingerprint"…), or null when none is set up. */
export async function biometricName(): Promise<string | null> {
  if (Platform.OS === "web") return null
  if (!(await LocalAuthentication.hasHardwareAsync()) || !(await LocalAuthentication.isEnrolledAsync())) return null
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync()
  const ios = Platform.OS === "ios"
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return ios ? "Face ID" : "Face unlock"
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return ios ? "Touch ID" : "Fingerprint"
  return "Biometrics"
}

/** Asks for biometrics. The device passcode is allowed as a fallback, so a failed face scan never locks anyone out. */
export async function authenticate(): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({ promptMessage: "Unlock Reflecta", cancelLabel: "Cancel" })
  return result.success
}
