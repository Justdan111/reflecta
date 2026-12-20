import { useState, type ReactNode } from "react"
import { Alert, Pressable, Switch, Text, View } from "react-native"
import { useRouter } from "expo-router"
import Constants from "expo-constants"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { ChevronRight, LogOut, Trash2 } from "react-native-feather"
import { Screen } from "@/components/ui/screen"
import { logout } from "@/services/auth"
import { enter } from "@/lib/motion"
import { haptics } from "@/lib/haptics"

/** A settings row that highlights the instant it's touched. */
function Row({
  label,
  detail,
  subtitle,
  onPress,
  destructive,
  icon,
  last,
}: {
  label: string
  detail?: string
  subtitle?: string
  onPress?: () => void
  destructive?: boolean
  icon?: ReactNode
  last?: boolean
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ backgroundColor: pressed ? "#242424" : "transparent" })}
      className={`flex-row justify-between items-center px-5 py-4 ${last ? "" : "border-b border-[#262626]"}`}
    >
      <View className="flex-1 pr-3">
        <Text className={`text-base font-medium ${destructive ? "text-[#EF4444]" : "text-white"}`}>{label}</Text>
        {subtitle && <Text className="text-[#666666] text-sm mt-0.5">{subtitle}</Text>}
      </View>
      <View className="flex-row items-center gap-2">
        {detail && <Text className="text-[#808080] text-sm">{detail}</Text>}
        {icon ?? <ChevronRight color="#555555" width={18} />}
      </View>
    </Pressable>
  )
}

function Section({ title, children, index }: { title: string; children: ReactNode; index: number }) {
  const reduceMotion = useReducedMotion()
  return (
    <Animated.View entering={enter(index, reduceMotion)}><View className="mb-7">
      <Text className="text-[#666666] text-xs font-semibold tracking-widest mb-2 ml-1">{title}</Text>
      <View className="bg-[#1A1A1A] rounded-2xl border border-[#262626] overflow-hidden">{children}</View>
    </View></Animated.View>
  )
}

export default function SettingsScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [biometricEnabled, setBiometricEnabled] = useState(false)
  const version = Constants.expoConfig?.version ?? "1.0.0"

  const handleLogoutPress = () => {
    haptics.light()
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await logout()
          router.replace("/login")
        },
      },
    ])
  }

  return (
    <Screen>
      <Animated.View entering={enter(0, reduceMotion)}><View className="mt-4 mb-8">
        <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight">Settings</Text>
      </View></Animated.View>

      <Animated.View entering={enter(1, reduceMotion)}><View className="bg-[#1A1A1A] rounded-2xl p-5 mb-7 border border-[#262626]">
        <View className="bg-[#2A2520] px-3 py-1 rounded-md self-start mb-3">
          <Text className="text-[#C9A24D] text-xs font-bold tracking-widest">PRIVATE</Text>
        </View>
        <Text className="text-white text-lg font-semibold tracking-tight mb-2">Privacy-first reflection</Text>
        <Text className="text-[#9A9A9A] text-sm leading-5">
          Your thoughts are your own. Your reflections are saved to your account, and only you can see them in the app.
        </Text>
      </View></Animated.View>

      <Section title="DAILY RHYTHM" index={2}>
        <Row label="Daily Reminder" subtitle="Pause and reflect" detail="9:30 PM" />
        <View className="flex-row justify-between items-center px-5 py-4">
          <View className="flex-1">
            <Text className="text-white text-base font-medium">Biometric Lock</Text>
            <Text className="text-[#666666] text-sm mt-0.5">Use Face ID to unlock</Text>
          </View>
          <Switch
            value={biometricEnabled}
            onValueChange={(v) => {
              haptics.selection()
              setBiometricEnabled(v)
            }}
            trackColor={{ false: "#2A2A2A", true: "#6D5D8B" }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="#2A2A2A"
            accessibilityLabel="Biometric Lock"
          />
        </View>
      </Section>

      <Section title="OWNERSHIP" index={3}>
        <Row label="Export Data" detail="JSON, PDF" />
        <Row label="Theme" detail="Midnight" />
        <Row label="Clear All Reflections" destructive icon={<Trash2 color="#EF4444" width={18} />} last />
      </Section>

      <Section title="REFLECTA" index={4}>
        <Row label="About Reflecta" />
        <Row label="Privacy Policy" />
        <Row label="Support" last />
      </Section>

      <Section title="ACCOUNT" index={5}>
        <Row label="Log Out" destructive onPress={handleLogoutPress} icon={<LogOut color="#EF4444" width={18} />} last />
      </Section>

      <Text className="text-[#555555] text-xs tracking-widest text-center mt-2">VERSION {version}</Text>
    </Screen>
  )
}
