import { Linking, Text, View } from "react-native"
import { useRouter } from "expo-router"
import Constants from "expo-constants"
import { Screen } from "@/components/ui/screen"
import { PageHeader } from "@/components/ui/page-header"
import { PressableScale } from "@/components/ui/pressable-scale"
import { SUPPORT_URL } from "@/lib/links"

export default function AboutScreen() {
  const router = useRouter()
  const version = Constants.expoConfig?.version ?? "1.0.0"
  return (
    <Screen header={<PageHeader title="ABOUT" />} withTabBar={false}>
      <View className="items-center mt-8 mb-8">
        <Text className="text-5xl mb-4">🌙</Text>
        <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight">Reflecta</Text>
        <Text className="text-[#666666] text-sm mt-1 tracking-widest">VERSION {version}</Text>
      </View>

      <Text className="text-[#9A9A9A] text-base leading-6 mb-4">
        Reflecta is a quiet place to check in with yourself. Log how you feel, write a few lines, and over time see which days
        lift you up and which weigh on you.
      </Text>
      <Text className="text-[#9A9A9A] text-base leading-6 mb-8">
        Your insights are worked out from your own entries only. There are no ads and no tracking.
      </Text>

      <View className="gap-3">
        <PressableScale onPress={() => router.push("/privacy")} accessibilityLabel="Privacy Policy" className="bg-[#1A1A1A] border border-[#262626] rounded-xl px-5 py-4">
          <Text className="text-white font-medium">Privacy Policy</Text>
        </PressableScale>
        <PressableScale onPress={() => Linking.openURL(SUPPORT_URL)} accessibilityLabel="Get support or report a problem" className="bg-[#1A1A1A] border border-[#262626] rounded-xl px-5 py-4">
          <Text className="text-white font-medium">Get support or report a problem</Text>
        </PressableScale>
      </View>
    </Screen>
  )
}
