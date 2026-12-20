import { useEffect } from "react"
import { Text, View } from "react-native"
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated"
import { PressableScale } from "@/components/ui/pressable-scale"
import { spring } from "@/lib/motion"

export const MOODS = [
  { id: 1, emoji: "😔", label: "Sad" },
  { id: 2, emoji: "😕", label: "Pensive" },
  { id: 3, emoji: "😐", label: "Neutral" },
  { id: 4, emoji: "🙂", label: "Calm" },
  { id: 5, emoji: "✨", label: "Radiant" },
] as const

export function moodById(id?: number | null) {
  return MOODS.find((m) => m.id === id)
}

interface MoodPickerProps {
  value: number | null
  onChange: (mood: number) => void
}

/** Five moods in a row. The chosen one lifts and gets a gold ring; the others step back. */
export function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Mood"
      className="flex-row justify-between bg-[#1E1E1E] px-3 py-4 rounded-3xl border border-[#2A2A2A]"
    >
      {MOODS.map((mood) => (
        <MoodOption
          key={mood.id}
          emoji={mood.emoji}
          label={mood.label}
          selected={value === mood.id}
          dimmed={value !== null && value !== mood.id}
          onPress={() => onChange(mood.id)}
        />
      ))}
    </View>
  )
}

interface MoodOptionProps {
  emoji: string
  label: string
  selected: boolean
  dimmed: boolean
  onPress: () => void
}

function MoodOption({ emoji, label, selected, dimmed, onPress }: MoodOptionProps) {
  const reduceMotion = useReducedMotion()
  const progress = useSharedValue(selected ? 1 : 0)
  const dim = useSharedValue(dimmed ? 1 : 0)

  useEffect(() => {
    progress.value = withSpring(selected ? 1 : 0, spring.default)
    dim.value = withSpring(dimmed ? 1 : 0, spring.default)
  }, [selected, dimmed, progress, dim])

  const bubbleStyle = useAnimatedStyle(() => ({
    opacity: 1 - dim.value * 0.5,
    transform: reduceMotion ? [] : [{ scale: 1 + progress.value * 0.08 }, { translateY: -progress.value * 2 }],
  }))

  return (
    <PressableScale
      haptic="selection"
      scaleTo={0.9}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      className="items-center w-14"
    >
      <Animated.View style={bubbleStyle}>
        <View
          className={`w-14 h-14 rounded-full justify-center items-center border-2 ${
            selected ? "bg-[#6D5D8B] border-[#C9A24D]" : "bg-[#2A2A2A] border-transparent"
          }`}
        >
          <Text className="text-3xl">{emoji}</Text>
        </View>
      </Animated.View>
      <Text className={`text-[11px] mt-2 font-medium ${selected ? "text-[#E5E5E5]" : "text-[#666666]"}`}>
        {label}
      </Text>
    </PressableScale>
  )
}
