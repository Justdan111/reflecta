import { useState } from "react"
import { View, Text, LayoutChangeEvent } from "react-native"
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated"
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from "react-native-svg"
import type { WeeklyDayData } from "@/services/reflection"

interface MoodChartProps {
  weeklyData?: WeeklyDayData[]
  /** Average mood label for the week from the API, e.g. "Positive" */
  avgMood?: string
}

const MAX_MOOD = 5
const CHART_HEIGHT = 240
const PADDING_X = 20
const PADDING_TOP = 20
const PADDING_BOTTOM = 20

export function MoodChart({ weeklyData, avgMood }: MoodChartProps) {
  const [chartWidth, setChartWidth] = useState(0)
  const loggedDays = weeklyData?.filter((d) => d.mood !== null).length ?? 0

  if (!weeklyData || loggedDays === 0) {
    return (
      <View className="bg-[#1E1E1E] rounded-2xl p-8 border border-[#2A2A2A] mb-6 items-center">
        <Text className="text-5xl mb-4">📊</Text>
        <Text className="text-[#E5E5E5] text-lg font-semibold mb-2 text-center">
          No mood data yet
        </Text>
        <Text className="text-[#9A9A9A] text-sm text-center leading-6">
          Start checking in daily to see your mood trends visualized here.
        </Text>
      </View>
    )
  }

  const onLayout = (e: LayoutChangeEvent) => setChartWidth(e.nativeEvent.layout.width)

  const segmentWidth = (chartWidth - PADDING_X * 2) / Math.max(weeklyData.length - 1, 1)
  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM
  const pointFor = (index: number, mood: number) => ({
    x: PADDING_X + index * segmentWidth,
    y: PADDING_TOP + plotHeight - (mood / MAX_MOOD) * plotHeight,
  })

  // Draw a curve only between consecutive days that both have entries, so missing days show as gaps
  const segments: string[] = []
  weeklyData.forEach((item, idx) => {
    const prev = weeklyData[idx - 1]
    if (idx === 0 || item.mood === null || !prev || prev.mood === null) return
    const a = pointFor(idx - 1, prev.mood)
    const b = pointFor(idx, item.mood)
    const cp1 = a.x + segmentWidth / 3
    const cp2 = b.x - segmentWidth / 3
    segments.push(`M${a.x},${a.y} C${cp1},${a.y} ${cp2},${b.y} ${b.x},${b.y}`)
  })

  const bestMood = Math.max(...weeklyData.map((d) => d.mood ?? 0))

  return (
    <View className="bg-[#1E1E1E] rounded-2xl p-6 border border-[#2A2A2A] mb-6">
      {/* Header */}
      <Animated.View
        entering={FadeIn.duration(600)}
        className="flex-row justify-between items-start mb-8"
      >
        <View>
          <Text className="text-[#9A9A9A] text-xs font-semibold tracking-wider mb-2">
            MOOD TRENDS
          </Text>
          <Text className="text-[#6D5D8B] text-4xl font-bold">{avgMood || "—"}</Text>
        </View>
        <View className="bg-[#3A3A2A] px-4 py-2 rounded-full border border-[#4A4A3A]">
          <Text className="text-[#C9A24D] font-semibold text-sm">
            {loggedDays} of 7 days logged
          </Text>
        </View>
      </Animated.View>

      {/* Chart */}
      <Animated.View
        entering={FadeInUp.duration(800).delay(200)}
        className="mb-6"
        style={{ height: CHART_HEIGHT }}
        onLayout={onLayout}
      >
        {/* Grid lines at moods 1–5 */}
        <View className="absolute inset-0">
          {[1, 2, 3, 4, 5].map((mood) => (
            <View
              key={mood}
              className="absolute w-full border-b border-[#2A2A2A]"
              style={{ top: pointFor(0, mood).y }}
            />
          ))}
        </View>

        {chartWidth > 0 && (
          <Svg width={chartWidth} height={CHART_HEIGHT}>
            <Defs>
              <LinearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#6D5D8B" stopOpacity="1" />
                <Stop offset="1" stopColor="#8D7DAB" stopOpacity="1" />
              </LinearGradient>
            </Defs>

            {segments.map((d, i) => (
              <Path
                key={i}
                d={d}
                stroke="url(#lineGradient)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
            ))}

            {/* Data points; the week's best day is highlighted */}
            {weeklyData.map((item, idx) => {
              if (item.mood === null) return null
              const { x, y } = pointFor(idx, item.mood)
              const isBest = item.mood === bestMood
              return (
                <Circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r={isBest ? 6 : 4}
                  fill={isBest ? "#C9A24D" : "#6D5D8B"}
                  stroke={isBest ? "#C9A24D" : "#8D7DAB"}
                  strokeWidth="2"
                />
              )
            })}
          </Svg>
        )}
      </Animated.View>

      {/* Day labels; days without entries are dimmed */}
      <Animated.View
        entering={FadeInUp.duration(600).delay(400)}
        className="flex-row justify-between px-2"
      >
        {weeklyData.map((item, idx) => (
          <Text
            key={idx}
            className={`text-xs font-medium ${item.mood === null ? "text-[#3A3A3A]" : "text-[#666666]"}`}
          >
            {item.day}
          </Text>
        ))}
      </Animated.View>
    </View>
  )
}
