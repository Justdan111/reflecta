import { ActivityIndicator, Text, View } from "react-native"
import { RefreshCw } from "react-native-feather"
import { PressableScale } from "@/components/ui/pressable-scale"

export function LoadingState({ label }: { label: string }) {
  return (
    <View className="items-center justify-center py-24" accessibilityLabel={label}>
      <ActivityIndicator size="large" color="#6D5D8B" />
      <Text className="text-[#9A9A9A] mt-4">{label}</Text>
    </View>
  )
}

export function ErrorState({ title, message, onRetry }: { title: string; message: string; onRetry: () => void }) {
  return (
    <View className="items-center justify-center py-24 px-4">
      <Text className="text-[#E5E5E5] text-lg font-semibold mb-2">{title}</Text>
      <Text className="text-[#9A9A9A] text-center leading-6 mb-6">{message}</Text>
      <PressableScale onPress={onRetry} className="bg-[#6D5D8B] px-6 py-3 rounded-xl flex-row items-center gap-2">
        <RefreshCw color="#fff" width={18} height={18} />
        <Text className="text-white font-semibold">Try again</Text>
      </PressableScale>
    </View>
  )
}

export function EmptyCard({ emoji, title, message }: { emoji: string; title: string; message: string }) {
  return (
    <View className="bg-[#1E1E1E] rounded-2xl p-8 border border-[#2A2A2A] items-center">
      <Text className="text-5xl mb-4">{emoji}</Text>
      <Text className="text-[#E5E5E5] text-lg font-semibold mb-2 text-center">{title}</Text>
      <Text className="text-[#9A9A9A] text-sm text-center leading-6">{message}</Text>
    </View>
  )
}
