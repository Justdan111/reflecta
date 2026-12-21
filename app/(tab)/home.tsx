import { useCallback, useEffect, useState } from "react"
import { ActivityIndicator, Text, View } from "react-native"
import { useFocusEffect, useRouter } from "expo-router"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { ChevronRight } from "react-native-feather"
import { Screen } from "@/components/ui/screen"
import { PressableScale } from "@/components/ui/pressable-scale"
import { MoodPicker, moodById } from "@/components/mood-picker"
import { getWeeklySummary, type WeeklySummary } from "@/services/reflection"
import { getStoredUser } from "@/services/auth"
import { enter, fadeIn } from "@/lib/motion"

function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 5) return "Still up"
  if (h < 12) return "Good morning"
  if (h < 18) return "Good afternoon"
  return "Good evening"
}

/** "14 Posts" → "14" */
function leadingNumber(str?: string) {
  return str?.match(/\d+/)?.[0] ?? "0"
}

export default function HomeScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [summary, setSummary] = useState<WeeklySummary | null>(null)
  const [isLoadingStats, setIsLoadingStats] = useState(true)
  const [firstName, setFirstName] = useState<string | null>(null)

  useEffect(() => {
    getStoredUser().then((u) => setFirstName(u?.name?.trim().split(/\s+/)[0] || null))
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      setSummary(await getWeeklySummary())
    } catch {
      setSummary(null)
    } finally {
      setIsLoadingStats(false)
    }
  }, [])

  // Refresh whenever Home comes back into view, e.g. right after saving a reflection
  useFocusEffect(
    useCallback(() => {
      fetchStats()
    }, [fetchStats])
  )

  const mood = moodById(selectedMood)
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })

  const checkIn = () => {
    if (!selectedMood) return
    router.push({ pathname: "/journal", params: { mood: selectedMood } })
    setSelectedMood(null)
  }

  return (
    <Screen onRefresh={fetchStats}>
      {/* Greeting */}
      <Animated.View entering={enter(0, reduceMotion)}><View className="mt-4 mb-10">
        <Text className="text-[#9A9A9A] text-sm font-medium tracking-wide uppercase mb-1">{today}</Text>
        <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight">
          {greeting()}
          {firstName ? `, ${firstName}` : ""}
        </Text>
      </View></Animated.View>

      {/* Check-in */}
      <Animated.View entering={enter(1, reduceMotion)}><View className="mb-10">
        <Text className="text-[#E5E5E5] text-4xl font-semibold tracking-tight leading-[44px] mb-2">
          How are you feeling?
        </Text>
        <Text className="text-[#9A9A9A] text-base leading-6 mb-6">
          Take a breath and check in with yourself.
        </Text>

        <MoodPicker value={selectedMood} onChange={setSelectedMood} />

        <View className="h-12 justify-center">
          {mood && (
            <Animated.View key={mood.id} entering={fadeIn(180)}>
              <Text className="text-[#9A9A9A] text-base text-center">
                You&apos;re feeling <Text className="text-[#E5E5E5] font-semibold">{mood.label.toLowerCase()}</Text> today
              </Text>
            </Animated.View>
          )}
        </View>

        <PressableScale
          haptic="medium"
          disabled={!selectedMood}
          onPress={checkIn}
          className={`py-4 rounded-2xl ${selectedMood ? "bg-[#6D5D8B]" : "bg-[#222222]"}`}
          accessibilityLabel="Check in and write a reflection"
        >
          <Text className={`text-center font-semibold text-base ${selectedMood ? "text-white" : "text-[#5A5A5A]"}`}>
            {selectedMood ? "Check in" : "Choose a mood to check in"}
          </Text>
        </PressableScale>
      </View></Animated.View>

      {/* This week */}
      <Animated.View entering={enter(2, reduceMotion)}>
        <Text className="text-[#9A9A9A] text-xs font-semibold tracking-widest mb-3">THIS WEEK</Text>
        <View className="flex-row gap-3 mb-3">
          <StatTile label="Reflections" value={leadingNumber(summary?.reflections)} loading={isLoadingStats} />
          <StatTile label="Day streak" value={leadingNumber(summary?.streak)} loading={isLoadingStats} accent />
        </View>
        <PressableScale
          onPress={() => router.push("/weekly")}
          accessibilityLabel="Weekly summary"
          className="bg-[#1E1E1E] rounded-2xl px-5 py-4 border border-[#2A2A2A] flex-row justify-between items-center"
        >
          <View>
            <Text className="text-[#E5E5E5] text-base font-semibold">Weekly summary</Text>
            <Text className="text-[#666666] text-sm mt-0.5">{summary?.dateRange || "Your week at a glance"}</Text>
          </View>
          <ChevronRight color="#666666" width={20} />
        </PressableScale>
        <PressableScale
          onPress={() => router.push("/history")}
          accessibilityLabel="Your reflections"
          containerStyle={{ marginTop: 12 }}
          className="bg-[#1E1E1E] rounded-2xl px-5 py-4 border border-[#2A2A2A] flex-row justify-between items-center"
        >
          <View>
            <Text className="text-[#E5E5E5] text-base font-semibold">Your reflections</Text>
            <Text className="text-[#666666] text-sm mt-0.5">Read, edit or delete past entries</Text>
          </View>
          <ChevronRight color="#666666" width={20} />
        </PressableScale>
      </Animated.View>
    </Screen>
  )
}

function StatTile({ label, value, loading, accent }: { label: string; value: string; loading: boolean; accent?: boolean }) {
  return (
    <View className="flex-1 bg-[#1E1E1E] rounded-2xl p-5 border border-[#2A2A2A]">
      {loading ? (
        <ActivityIndicator size="small" color="#6D5D8B" style={{ alignSelf: "flex-start", height: 36 }} />
      ) : (
        <Text className={`text-3xl font-bold tracking-tight ${accent ? "text-[#C9A24D]" : "text-[#E5E5E5]"}`}>{value}</Text>
      )}
      <Text className="text-[#9A9A9A] text-sm mt-1">{label}</Text>
    </View>
  )
}
