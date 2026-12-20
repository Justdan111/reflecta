import { View, Text } from "react-native"
import { PressableScale } from "@/components/ui/pressable-scale"

interface StatCardProps {
  icon?: string
  label: string
  value: string | number
  description?: string
  title?: string
  buttonText?: string
  onPress?: () => void
}

export function StatCard({ icon, label, value, description, title, buttonText, onPress }: StatCardProps) {
  return (
    <View className="bg-[#1E1E1E] rounded-3xl overflow-hidden border border-[#2A2A2A]">
      <View className="bg-[#252525] px-6 py-10 items-center">
        <Text className="text-[#C9A24D] text-6xl font-bold tracking-tighter mb-2">{value}</Text>
        <Text className="text-[#9A9A9A] text-xs font-semibold tracking-widest">{label}</Text>
      </View>

      <View className="px-6 py-6">
        {(icon || title) && (
          <View className="flex-row items-start mb-3">
            {icon && <Text className="text-2xl mr-3">{icon}</Text>}
            <Text className="text-white text-xl font-semibold tracking-tight flex-1 leading-7">{title}</Text>
          </View>
        )}

        {description && <Text className="text-[#9A9A9A] text-sm leading-6 mb-6">{description}</Text>}

        {onPress && (
          <PressableScale onPress={onPress} className="bg-[#6D5D8B] py-4 rounded-2xl">
            <Text className="text-white text-center font-semibold text-base">{buttonText || "View details"}</Text>
          </PressableScale>
        )}
      </View>
    </View>
  )
}
