import { Platform, Share, Text, View } from "react-native"
import { useRouter } from "expo-router"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { ChevronLeft, Share2 } from "react-native-feather"
import { Screen } from "@/components/ui/screen"
import { PressableScale } from "@/components/ui/pressable-scale"
import { EmptyCard, ErrorState, LoadingState } from "@/components/ui/states"
import { StatsCard } from "@/components/stats-card"
import { MoodChart } from "@/components/mood-chart"
import { getWeeklySummary } from "@/services/reflection"
import { useFocusedData } from "@/lib/use-focused-data"
import { enter } from "@/lib/motion"
import { weeklyShareText } from "@/lib/weekly-share"

// Browsers without the Web Share API get no button rather than one that fails
const canShare = Platform.OS !== "web" || typeof globalThis.navigator?.share === "function"

export default function WeeklyScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const { data: summary, error, loading, reload } = useFocusedData(getWeeklySummary, "Failed to load weekly summary")
  // Numbers only: the insight is drawn from private notes
  const shareText = canShare && summary ? weeklyShareText(summary) : null

  const header = (
    <View className="flex-row justify-between items-center px-6 py-3">
      <PressableScale haptic={false} onPress={() => router.back()} accessibilityLabel="Back" hitSlop={12}>
        <ChevronLeft color="#E5E5E5" />
      </PressableScale>
      <Text className="text-[#9A9A9A] text-sm font-semibold tracking-widest">WEEKLY SUMMARY</Text>
      {shareText ? (
        <PressableScale
          haptic={false}
          onPress={() => Share.share({ message: shareText }).catch(() => {})}
          accessibilityLabel="Share this week"
          hitSlop={12}
        >
          <Share2 color="#E5E5E5" width={20} />
        </PressableScale>
      ) : (
        // Keeps the title centred when there's nothing to share
        <View style={{ width: 20 }} />
      )}
    </View>
  )

  if (loading && !summary) {
    return (
      <Screen header={header}>
        <LoadingState label="Loading your week…" />
      </Screen>
    )
  }

  if (error && !summary) {
    return (
      <Screen header={header}>
        <ErrorState title="Unable to load summary" message={error} onRetry={reload} />
      </Screen>
    )
  }

  const hasData = !!summary?.weeklyData?.some((d) => d.mood !== null)

  return (
    <Screen header={header} onRefresh={reload}>
      <Animated.View entering={enter(0, reduceMotion)}><View className="mt-2 mb-6">
        <Text className="text-white text-3xl font-bold tracking-tight mb-1">Your week at a glance</Text>
        <Text className="text-[#666666] text-sm">{summary?.dateRange || "This week"}</Text>
      </View></Animated.View>

      <Animated.View entering={enter(1, reduceMotion)}>
        {hasData ? (
          <MoodChart weeklyData={summary?.weeklyData} avgMood={summary?.avgMood} />
        ) : (
          <View className="mb-6">
            <EmptyCard emoji="📊" title="No mood data yet" message="Start checking in daily to see your mood trends visualized here." />
          </View>
        )}
      </Animated.View>

      <Animated.View entering={enter(2, reduceMotion)}><View className="gap-3 mb-8">
        <View className="flex-row gap-3">
          <StatsCard icon="😊" label="AVG MOOD" value={summary?.avgMood || "—"} />
          <StatsCard icon="🧘" label="TOP EMOTION" value={summary?.topEmotion || "—"} />
        </View>
        <View className="flex-row gap-3">
          <StatsCard icon="📝" label="REFLECTIONS" value={summary?.reflections || "0 Posts"} />
          <StatsCard icon="⚡" label="STREAK" value={summary?.streak || "0 Days"} accent />
        </View>
      </View></Animated.View>

      <Animated.View entering={enter(3, reduceMotion)}>
        <Text className="text-white text-xl font-bold tracking-tight mb-4">This week</Text>
        <View className="bg-[#1E1E1E] rounded-2xl p-5 border border-[#2A2A2A] mb-6">
          <Text className="text-[#C9C9C9] text-base leading-7">
            {summary?.insight || "Keep reflecting to see a summary of your week here."}
          </Text>
        </View>

        <PressableScale className="bg-[#6D5D8B] rounded-2xl py-4 mb-4">
          <Text className="text-white font-semibold text-base text-center">Export PDF Journal</Text>
        </PressableScale>

        <Text className="text-[#666666] text-[11px] text-center tracking-widest">ONLY VISIBLE TO YOU</Text>
      </Animated.View>
    </Screen>
  )
}
