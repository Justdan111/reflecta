import { Text, View } from "react-native"
import { useRouter } from "expo-router"
import { ChevronLeft } from "react-native-feather"
import { PressableScale } from "@/components/ui/pressable-scale"

/** Back chevron and a small caps title, for pushed screens. */
export function PageHeader({ title }: { title: string }) {
  const router = useRouter()
  return (
    <View className="flex-row items-center px-6 py-3">
      <PressableScale
        haptic={false}
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        accessibilityLabel="Back"
        hitSlop={12}
      >
        <ChevronLeft color="#E5E5E5" />
      </PressableScale>
      <Text className="flex-1 text-center text-[#9A9A9A] text-sm font-semibold tracking-widest mr-6">{title}</Text>
    </View>
  )
}
