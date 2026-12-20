import { Text, View } from "react-native"
import Animated from "react-native-reanimated"
import { fadeIn } from "@/lib/motion"

/** Inline banner for a form-level error (e.g. wrong password), announced to screen readers. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <Animated.View
      entering={fadeIn(150)}
     
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View className="bg-[#2A1515] border border-[#5A2A2A] rounded-xl px-4 py-3 mb-5">
        <Text className="text-[#F2A7A7] text-sm">{message}</Text>
      </View>
    </Animated.View>
  )
}
