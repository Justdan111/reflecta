import { useEffect, useState } from "react"
import { ActivityIndicator, Linking, Switch, Text, View } from "react-native"
import { useRouter } from "expo-router"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { ChevronLeft } from "react-native-feather"
import { Screen } from "@/components/ui/screen"
import { PressableScale } from "@/components/ui/pressable-scale"
import { FormError } from "@/components/ui/form-error"
import { disableReminder, enableReminder, getReminder, remindersSupported, type Reminder } from "@/lib/reminders"
import { formatTime } from "@/lib/format-time"
import { enter } from "@/lib/motion"
import { haptics } from "@/lib/haptics"

const TIMES: Reminder[] = [
  { hour: 7, minute: 0 },
  { hour: 8, minute: 0 },
  { hour: 9, minute: 0 },
  { hour: 12, minute: 30 },
  { hour: 18, minute: 0 },
  { hour: 20, minute: 0 },
  { hour: 21, minute: 0 },
  { hour: 21, minute: 30 },
  { hour: 22, minute: 0 },
]
const DEFAULT_TIME = TIMES[7]

/** Turn the daily check-in reminder on or off and choose its time. */
export default function ReminderScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [loaded, setLoaded] = useState(false)
  const [reminder, setReminder] = useState<Reminder | null>(null)
  const [choice, setChoice] = useState<Reminder>(DEFAULT_TIME)
  const [saving, setSaving] = useState(false)
  const [denied, setDenied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getReminder().then((r) => {
      setReminder(r)
      if (r) setChoice(r)
      setLoaded(true)
    })
  }, [])

  const schedule = async (time: Reminder) => {
    setSaving(true)
    setError(null)
    setDenied(false)
    try {
      if ((await enableReminder(time)) === "denied") {
        haptics.error()
        setDenied(true)
        return
      }
      haptics.success()
      setReminder(time)
    } catch {
      haptics.error()
      setError("Couldn't set the reminder. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const toggle = async (on: boolean) => {
    haptics.selection()
    if (on) return schedule(choice)
    setSaving(true)
    try {
      await disableReminder()
      setReminder(null)
      setDenied(false)
    } finally {
      setSaving(false)
    }
  }

  const pick = (time: Reminder) => {
    haptics.selection()
    setChoice(time)
    if (reminder) schedule(time)
  }

  const header = (
    <View className="flex-row items-center px-6 py-3">
      <PressableScale haptic={false} onPress={() => router.back()} accessibilityLabel="Back" hitSlop={12}>
        <ChevronLeft color="#E5E5E5" />
      </PressableScale>
      <Text className="flex-1 text-center text-[#9A9A9A] text-sm font-semibold tracking-widest mr-6">DAILY REMINDER</Text>
    </View>
  )

  if (!remindersSupported) {
    return (
      <Screen header={header}>
        <Text className="text-[#9A9A9A] mt-8 text-center leading-6">
          Reminders work in the Reflecta app for iPhone and Android.
        </Text>
      </Screen>
    )
  }

  if (!loaded) {
    return (
      <Screen header={header}>
        <ActivityIndicator color="#9A9A9A" style={{ marginTop: 32 }} />
      </Screen>
    )
  }

  const on = !!reminder
  const selected = reminder ?? choice

  return (
    <Screen header={header}>
      <Animated.View entering={enter(0, reduceMotion)}>
        <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight mt-4 mb-2">A nudge to reflect</Text>
        <Text className="text-[#9A9A9A] text-base leading-6 mb-7">
          One quiet notification a day. It never shows anything you&apos;ve written.
        </Text>
      </Animated.View>

      <Animated.View entering={enter(1, reduceMotion)}>
        <View className="bg-[#1A1A1A] rounded-2xl border border-[#262626] flex-row items-center justify-between px-5 py-4 mb-6">
          <View className="flex-1 pr-3">
            <Text className="text-white text-base font-medium">Remind me every day</Text>
            <Text className="text-[#666666] text-sm mt-0.5">{on ? `At ${formatTime(selected.hour, selected.minute)}` : "Off"}</Text>
          </View>
          {saving ? (
            <ActivityIndicator color="#9A9A9A" />
          ) : (
            <Switch
              value={on}
              onValueChange={toggle}
              trackColor={{ false: "#2A2A2A", true: "#6D5D8B" }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#2A2A2A"
              accessibilityLabel="Remind me every day"
            />
          )}
        </View>
      </Animated.View>

      {denied && (
        <View className="bg-[#2A1515] border border-[#5A2A2A] rounded-xl px-4 py-3 mb-6">
          <Text className="text-[#F2A7A7] text-sm leading-5 mb-3">
            Notifications are turned off for Reflecta. Turn them on in your device settings to get reminders.
          </Text>
          <PressableScale onPress={() => Linking.openSettings()} accessibilityLabel="Open Settings" containerStyle={{ alignSelf: "flex-start" }}>
            <Text className="text-[#F2A7A7] font-semibold">Open Settings</Text>
          </PressableScale>
        </View>
      )}
      <FormError message={error} />

      <Animated.View entering={enter(2, reduceMotion)}>
        <Text className="text-[#666666] text-xs font-semibold tracking-widest mb-3 ml-1">TIME</Text>
        <View className="flex-row flex-wrap gap-2">
          {TIMES.map((t) => {
            const active = t.hour === selected.hour && t.minute === selected.minute
            const label = formatTime(t.hour, t.minute)
            return (
              <PressableScale
                key={label}
                haptic={false}
                onPress={() => pick(t)}
                disabled={saving}
                accessibilityRole="radio"
                accessibilityState={{ checked: active, disabled: saving }}
                aria-checked={active}
                accessibilityLabel={label}
                className={`px-4 py-2.5 rounded-xl border ${active ? "bg-[#2A2633] border-[#6D5D8B]" : "bg-[#1A1A1A] border-[#262626]"}`}
              >
                <Text className={active ? "text-[#C9B8E8] font-semibold" : "text-[#9A9A9A]"}>{label}</Text>
              </PressableScale>
            )
          })}
        </View>
      </Animated.View>
    </Screen>
  )
}
