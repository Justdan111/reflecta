import { View, Text, Pressable } from "react-native"
import Animated, {
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withDelay,
} from "react-native-reanimated"
import { useEffect } from "react"
import { useRouter } from "expo-router"
import type { MoodDistributionItem } from "@/services/reflection"

interface MoodDistributionProps {
  moods?: MoodDistributionItem[]
}

const DAY_NAMES: Record<string, string> = {
  Mon: "Mondays", Tue: "Tuesdays", Wed: "Wednesdays",
  Thu: "Thursdays", Fri: "Fridays", Sat: "Saturdays", Sun: "Sundays",
}

export function MoodDistribution({ moods }: MoodDistributionProps) {
  const router = useRouter()
  const logged = (moods ?? []).filter((m): m is MoodDistributionItem & { value: number } => m.value !== null)

  if (!moods || logged.length === 0) {
    return (
      <View className="bg-[#1E1E1E] rounded-2xl p-8 border border-[#2A2A2A] items-center">
        <Text className="text-5xl mb-4">📈</Text>
        <Text className="text-[#E5E5E5] text-lg font-semibold mb-2 text-center">
          No mood patterns yet
        </Text>
        <Text className="text-[#9A9A9A] text-sm text-center leading-6">
          Check in for a few days to see your weekly mood distribution.
        </Text>
      </View>
    )
  }

  const lowest = logged.reduce((min, m) => (m.value < min.value ? m : min))
  const highest = logged.reduce((max, m) => (m.value > max.value ? m : max))
  // Only describe a pattern when there are at least two different days to compare
  const hasPattern = logged.length >= 2 && highest.value > lowest.value
  const dayName = (abbrev: string) => DAY_NAMES[abbrev] || abbrev

  return (
    <View className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A]">
      {/* Chart: bar height is the day's average mood (mood 5 = full height) */}
      <View className="h-64 mb-3 flex-row items-end justify-between gap-2">
        {moods.map((mood, index) => (
          <MoodBar key={mood.day} mood={mood} index={index} />
        ))}
      </View>
      <View className="flex-row justify-between gap-2 mb-8">
        {moods.map((mood) => (
          <Text
            key={mood.day}
            className={`flex-1 text-center text-xs font-medium ${mood.value === null ? "text-[#3A3A3A]" : "text-[#666666]"}`}
          >
            {mood.day}
          </Text>
        ))}
      </View>

      {/* Title and description */}
      <View className="mb-6">
        <View className="flex-row items-center mb-3">
          <Text className="text-2xl mr-2">📅</Text>
          <Text className="text-[#E5E5E5] text-lg font-semibold flex-1">
            {hasPattern ? `You feel best on ${dayName(highest.day)}` : "Your pattern is still forming"}
          </Text>
        </View>
        <Text className="text-[#9A9A9A] text-sm leading-6">
          {hasPattern
            ? `Over the last 8 weeks, your mood has been highest on ${dayName(highest.day)} and lowest on ${dayName(lowest.day)}.`
            : "Check in on different days of the week to see which ones tend to feel better."}
        </Text>
      </View>

      <Pressable
        onPress={() => router.push("/weekly")}
        className="bg-[#6D5D8B] py-4 rounded-2xl active:opacity-80"
      >
        <Text className="text-white text-center font-semibold text-base">
          View This Week
        </Text>
      </Pressable>
    </View>
  )
}

interface MoodBarProps {
  mood: MoodDistributionItem
  index: number
}

function MoodBar({ mood, index }: MoodBarProps) {
  const height = useSharedValue(0)
  const target = mood.value ?? 0

  useEffect(() => {
    height.value = withDelay(index * 100, withSpring(target, { damping: 15, stiffness: 100 }))
  }, [height, target, index])

  const animatedStyle = useAnimatedStyle(() => ({
    height: `${height.value}%`,
  }))

  return (
    <Animated.View
      entering={FadeInUp.duration(500).delay(index * 80)}
      className="flex-1 items-center justify-end h-full"
    >
      {mood.value === null ? (
        // No entries on this weekday: a thin placeholder instead of a made-up value
        <View className="w-full h-1 rounded-full bg-[#2A2A2A]" />
      ) : (
        <Animated.View
          style={[animatedStyle, { backgroundColor: mood.color }]}
          className="w-full rounded-lg"
        />
      )}
    </Animated.View>
  )
}
