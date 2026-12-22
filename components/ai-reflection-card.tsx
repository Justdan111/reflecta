import { useCallback, useEffect, useState } from "react"
import { ActivityIndicator, Text, View } from "react-native"
import { useFocusEffect, useRouter } from "expo-router"
import Animated from "react-native-reanimated"
import { PressableScale } from "@/components/ui/pressable-scale"
import { getAISettings, getWeeklyReflection, type AISettings } from "@/services/ai"
import { aiCard } from "@/lib/ai-card"
import { apiErrorMessage } from "@/lib/errors"
import { fadeIn } from "@/lib/motion"

/**
 * The Weekly screen's AI slot: an invitation for people who haven't opted in, or the AI's
 * reflection for those who have. Nothing is sent to the AI unless they opted in.
 */
export function AIReflectionCard({ hasEntries, refreshKey }: { hasEntries: boolean; refreshKey: unknown }) {
  const router = useRouter()
  const [settings, setSettings] = useState<AISettings | null>(null)
  // Which request a result belongs to, so a stale answer never shows and "loading" needs no extra state
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ for: unknown; attempt: number; text?: string | null; error?: string } | null>(null)

  // Settings can change on the opt-in screen, so re-read them whenever Weekly is shown
  useFocusEffect(
    useCallback(() => {
      getAISettings().then(setSettings).catch(() => setSettings(null))
    }, [])
  )

  const state = aiCard(settings, hasEntries)

  useEffect(() => {
    if (state !== "reflection") return
    let cancelled = false
    getWeeklyReflection().then(
      (r) => !cancelled && setResult({ for: refreshKey, attempt, text: r.summary }),
      (err) =>
        !cancelled &&
        setResult({ for: refreshKey, attempt, error: apiErrorMessage(err, "Couldn't write your reflection. Please try again later.") })
    )
    return () => {
      cancelled = true
    }
  }, [state, refreshKey, attempt])

  const current = result && result.for === refreshKey && result.attempt === attempt ? result : null
  const loading = state === "reflection" && !current
  const text = current?.text ?? null
  const error = current?.error ?? null
  const retry = () => setAttempt((a) => a + 1)

  if (state === "hidden") return null

  if (state === "invite") {
    return (
      <PressableScale
        onPress={() => router.push("/ai-reflections")}
        accessibilityLabel="Get an AI reflection on your week"
        className="bg-[#1A1722] rounded-2xl p-5 border border-[#2E2840] mb-6"
      >
        <Text className="text-[#C9B8E8] text-xs font-semibold tracking-widest mb-2">OPTIONAL</Text>
        <Text className="text-white text-base font-semibold mb-1">Get your week in words</Text>
        <Text className="text-[#9A9A9A] text-sm leading-5">
          A few sentences on your week, written by AI from your check-ins. See what&apos;s shared before turning it on.
        </Text>
      </PressableScale>
    )
  }

  return (
    <View className="bg-[#1A1722] rounded-2xl p-5 border border-[#2E2840] mb-6" accessibilityLiveRegion="polite">
      <Text className="text-[#C9B8E8] text-xs font-semibold tracking-widest mb-3">YOUR WEEK, IN WORDS</Text>
      {loading ? (
        <View className="flex-row items-center gap-3 py-2">
          <ActivityIndicator color="#C9B8E8" />
          <Text className="text-[#9A9A9A] text-sm">Writing your reflection…</Text>
        </View>
      ) : error ? (
        <View>
          <Text className="text-[#F2A7A7] text-sm leading-5 mb-3">{error}</Text>
          <PressableScale onPress={retry} accessibilityLabel="Try again" containerStyle={{ alignSelf: "flex-start" }}>
            <Text className="text-[#C9B8E8] font-semibold">Try again</Text>
          </PressableScale>
        </View>
      ) : text ? (
        <Animated.View entering={fadeIn(200)}>
          <Text className="text-[#E5E5E5] text-base leading-7 mb-4">{text}</Text>
          <Text className="text-[#808080] text-xs leading-4">Written by AI from your entries. It can get things wrong.</Text>
        </Animated.View>
      ) : null}
    </View>
  )
}
