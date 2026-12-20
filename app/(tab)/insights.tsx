import { Text, View } from "react-native"
import { useRouter } from "expo-router"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { Screen } from "@/components/ui/screen"
import { EmptyCard, ErrorState, LoadingState } from "@/components/ui/states"
import { MoodDistribution } from "@/components/mood-distribution"
import { StatCard } from "@/components/stat-card"
import { getInsights } from "@/services/reflection"
import { useFocusedData } from "@/lib/use-focused-data"
import { enter } from "@/lib/motion"

export default function InsightsScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const { data: insights, error, loading, reload } = useFocusedData(getInsights, "Failed to load insights")

  if (loading && !insights) {
    return (
      <Screen>
        <LoadingState label="Loading insights…" />
      </Screen>
    )
  }

  if (error && !insights) {
    return (
      <Screen>
        <ErrorState title="Unable to load insights" message={error} onRetry={reload} />
      </Screen>
    )
  }

  const hasMoodData = !!insights?.moodDistribution?.some((d) => d.value !== null)
  const moodChange = insights?.moodChange

  return (
    <Screen onRefresh={reload}>
      <Animated.View entering={enter(0, reduceMotion)}><View className="mt-4 mb-8">
        <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight">Insights</Text>
        <Text className="text-[#9A9A9A] text-base mt-1">Patterns from your check-ins</Text>
      </View></Animated.View>

      {/* Weekly rhythm */}
      <Animated.View entering={enter(1, reduceMotion)}><View className="mb-10">
        <Text className="text-xl font-semibold tracking-tight text-[#E5E5E5] mb-1">Weekly rhythm</Text>
        <Text className="text-[#666666] text-xs font-semibold tracking-widest mb-4">AVERAGE MOOD BY DAY · LAST 8 WEEKS</Text>
        {hasMoodData ? (
          <MoodDistribution moods={insights?.moodDistribution} />
        ) : (
          <EmptyCard emoji="📈" title="No mood patterns yet" message="Check in for a few days to see your weekly mood distribution." />
        )}
      </View></Animated.View>

      {/* Week over week */}
      <Animated.View entering={enter(2, reduceMotion)}><View className="mb-10">
        <Text className="text-xl font-semibold tracking-tight text-[#E5E5E5] mb-4">Compared to last week</Text>
        {moodChange?.title ? (
          <StatCard
            value={moodChange.value || "—"}
            label="MOOD CHANGE"
            icon="📈"
            title={moodChange.title}
            description={moodChange.description}
            buttonText="View this week"
            onPress={() => router.push("/weekly")}
          />
        ) : (
          <EmptyCard emoji="🔍" title="Not enough data yet" message="Check in this week and last week to see how your mood compares." />
        )}
      </View></Animated.View>

      {/* Reflection prompt */}
      <Animated.View entering={enter(3, reduceMotion)}><View className="bg-[#1E1E1E] rounded-2xl p-5 border border-[#2A2A2A]">
        <View className="flex-row items-start gap-3">
          <Text className="text-2xl">💡</Text>
          <View className="flex-1">
            <Text className="text-[#9A9A9A] text-xs font-semibold tracking-widest mb-2">SOMETHING TO REFLECT ON</Text>
            <Text className={insights?.prompt ? "text-[#E5E5E5] text-lg font-medium leading-7" : "text-[#666666] text-base leading-6"}>
              {insights?.prompt || "A reflection question based on your recent moods will appear here."}
            </Text>
          </View>
        </View>
      </View></Animated.View>
    </Screen>
  )
}
