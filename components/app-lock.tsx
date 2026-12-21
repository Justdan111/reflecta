import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { AppState, StyleSheet, Text, View } from "react-native"
import { Lock } from "react-native-feather"
import { PressableScale } from "@/components/ui/pressable-scale"
import { authenticate, isAppLockOn, loadAppLock } from "@/lib/app-lock"

/**
 * Covers the app until biometrics succeed, when Biometric Lock is on.
 * It locks on launch and whenever the app goes to the background. The app underneath
 * stays mounted, so unlocking returns to the same screen.
 */
export function AppLock({ children }: { children: ReactNode }) {
  const [state, setStateValue] = useState<"checking" | "locked" | "open">("checking")
  const current = useRef(state)
  const setState = useCallback((next: typeof state) => {
    current.current = next
    setStateValue(next)
  }, [])
  const prompting = useRef(false)

  const unlock = useCallback(async () => {
    if (prompting.current) return
    prompting.current = true
    try {
      if (await authenticate()) setState("open")
    } finally {
      prompting.current = false
    }
  }, [setState])

  useEffect(() => {
    let cancelled = false
    loadAppLock().then((on) => {
      if (cancelled) return
      setState(on ? "locked" : "open")
      if (on) unlock()
    })
    // "background" only: the biometric prompt itself makes the app "inactive"
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "background" && isAppLockOn()) setState("locked")
      if (next === "active" && current.current === "locked") unlock()
    })
    return () => {
      cancelled = true
      sub.remove()
    }
  }, [setState, unlock])

  return (
    <View style={{ flex: 1 }}>
      {children}
      {state !== "open" && (
        <View style={[StyleSheet.absoluteFill, styles.cover]} accessibilityViewIsModal>
          {state === "locked" && (
            <>
              <View className="w-16 h-16 rounded-full bg-[#1E1B24] items-center justify-center mb-5">
                <Lock color="#B5A6D6" width={26} />
              </View>
              <Text className="text-white text-xl font-semibold mb-2">Reflecta is locked</Text>
              <Text className="text-[#9A9A9A] text-sm mb-8">Unlock to see your reflections.</Text>
              <PressableScale onPress={unlock} accessibilityLabel="Unlock" className="bg-[#6D5D8B] rounded-xl px-8 py-3">
                <Text className="text-white font-semibold">Unlock</Text>
              </PressableScale>
            </>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  cover: { backgroundColor: "#121212", alignItems: "center", justifyContent: "center", zIndex: 10 },
})
