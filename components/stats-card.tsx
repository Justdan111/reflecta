import { Text, View } from "react-native"

interface StatsCardProps {
  icon?: string
  label: string
  value: string
  accent?: boolean
}

export function StatsCard({ icon, label, value, accent }: StatsCardProps) {
  return (
    <View className="bg-[#1E1E1E] rounded-2xl p-5 border border-[#2A2A2A] flex-1">
      {icon && <Text className="text-2xl mb-3">{icon}</Text>}
      <Text className="text-[#9A9A9A] text-xs font-semibold tracking-widest mb-1.5">{label}</Text>
      <Text className={`text-2xl font-bold tracking-tight ${accent ? "text-[#C9A24D]" : "text-white"}`}>{value}</Text>
    </View>
  )
}
