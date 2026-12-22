import { useCallback, useState } from "react"
import { ActivityIndicator, Text, View } from "react-native"
import { useFocusEffect, useRouter } from "expo-router"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { Screen } from "@/components/ui/screen"
import { PageHeader } from "@/components/ui/page-header"
import { PressableScale } from "@/components/ui/pressable-scale"
import { FormError } from "@/components/ui/form-error"
import { getAISettings, setAIEnabled, type AISettings } from "@/services/ai"
import { apiErrorMessage } from "@/lib/errors"
import { enter } from "@/lib/motion"
import { haptics } from "@/lib/haptics"

function Point({ title, body }: { title: string; body: string }) {
  return (
    <View className="mb-5">
      <Text className="text-white text-base font-semibold mb-1">{title}</Text>
      <Text className="text-[#9A9A9A] text-[15px] leading-6">{body}</Text>
    </View>
  )
}

/** Explains exactly what AI reflections send, and is the only place to opt in or out. */
export default function AIReflectionsScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [settings, setSettings] = useState<AISettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useFocusEffect(
    useCallback(() => {
      getAISettings()
        .then(setSettings)
        .catch((err) => setError(apiErrorMessage(err, "Couldn't load your AI settings.")))
    }, [])
  )

  const change = async (enabled: boolean) => {
    setSaving(true)
    setError(null)
    try {
      await setAIEnabled(enabled)
      haptics.success()
      setSettings((s) => (s ? { ...s, enabled } : s))
      if (enabled) router.back()
    } catch (err) {
      haptics.error()
      setError(apiErrorMessage(err, "Couldn't save that. Please try again."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Screen header={<PageHeader title="AI REFLECTIONS" />}>
      <Animated.View entering={enter(0, reduceMotion)}>
        <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight mt-4 mb-2">Your week, in words</Text>
        <Text className="text-[#9A9A9A] text-base leading-6 mb-7">
          Get a few sentences on your week on the Weekly screen, written by AI from your check-ins. It&apos;s off unless you
          turn it on.
        </Text>
      </Animated.View>

      <Animated.View entering={enter(1, reduceMotion)}>
        <View className="bg-[#1A1A1A] rounded-2xl border border-[#262626] p-5 mb-6">
          <Point
            title="What's sent"
            body="This week's check-ins: the day, your mood and what you wrote. Never your name, email or anything else about your account."
          />
          <Point
            title="Who gets it"
            body="Anthropic, the company that makes the Claude AI model, which writes the reflection. Anthropic says it doesn't use data sent this way to train its models."
          />
          <Point
            title="When"
            body="Only when you open the Weekly screen and your entries have changed since the last reflection. Otherwise the saved one is shown again."
          />
          <Point
            title="Turning it off"
            body="Turn it off any time here. That stops anything more being sent and deletes the reflection saved on Reflecta's server."
          />
          <Text className="text-[#808080] text-sm leading-5">
            AI can misread what you wrote. It&apos;s a prompt to reflect, not advice.
          </Text>
        </View>
      </Animated.View>

      <FormError message={error} />

      {settings === null && !error ? (
        <ActivityIndicator color="#9A9A9A" />
      ) : settings && !settings.available ? (
        <Text className="text-[#9A9A9A] text-center leading-6">AI reflections aren&apos;t available right now.</Text>
      ) : settings?.enabled ? (
        <View>
          <Text className="text-[#A7E0B8] text-center mb-4">AI reflections are on.</Text>
          <PressableScale
            onPress={() => change(false)}
            disabled={saving}
            accessibilityLabel="Turn off AI reflections"
            className="bg-[#2A1515] border border-[#5A2A2A] rounded-2xl py-4"
          >
            {saving ? <ActivityIndicator color="#F2A7A7" /> : <Text className="text-[#F2A7A7] font-semibold text-base text-center">Turn off and delete</Text>}
          </PressableScale>
        </View>
      ) : settings ? (
        <PressableScale
          onPress={() => change(true)}
          disabled={saving}
          accessibilityLabel="Turn on AI reflections"
          className="bg-[#6D5D8B] rounded-2xl py-4"
        >
          {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text className="text-white font-semibold text-base text-center">Turn on AI reflections</Text>}
        </PressableScale>
      ) : null}
    </Screen>
  )
}
