import { useEffect, useRef, useState } from "react"
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, type TextInputInstance, View } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { Check } from "react-native-feather"
import { Screen } from "@/components/ui/screen"
import { PressableScale } from "@/components/ui/pressable-scale"
import { MoodPicker, moodById } from "@/components/mood-picker"
import { createReflection } from "@/services/reflection"
import { enter, fadeIn } from "@/lib/motion"
import { haptics } from "@/lib/haptics"

const MAX_LENGTH = 500

type SaveState = "idle" | "saving" | "saved"

export default function JournalScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const params = useLocalSearchParams<{ mood?: string }>()
  const inputRef = useRef<TextInputInstance>(null)

  const [mood, setMood] = useState<number | null>(null)
  const [pickingMood, setPickingMood] = useState(true)
  const [noteText, setNoteText] = useState("")
  const [saveState, setSaveState] = useState<SaveState>("idle")
  const [error, setError] = useState<string | null>(null)

  // A mood chosen on Today arrives as a param; take it and go straight to writing.
  // Adjusting state while rendering (not in an effect) avoids an extra render pass.
  const fromParams = params.mood ? parseInt(params.mood, 10) : NaN
  const hasParamMood = fromParams >= 1 && fromParams <= 5
  const [seenParam, setSeenParam] = useState<string | undefined>(undefined)
  if (params.mood !== seenParam) {
    setSeenParam(params.mood)
    if (hasParamMood) {
      setMood(fromParams)
      setPickingMood(false)
    }
  }

  useEffect(() => {
    if (!hasParamMood) return
    const t = setTimeout(() => inputRef.current?.focus(), 350)
    return () => clearTimeout(t)
  }, [hasParamMood, params.mood])

  const chosen = moodById(mood)
  const length = [...noteText].length
  const canSave = !!mood && noteText.trim().length > 0 && saveState === "idle"

  const counterColor = length >= MAX_LENGTH ? "text-[#EF4444]" : length > MAX_LENGTH * 0.9 ? "text-[#C9A24D]" : "text-[#666666]"

  const save = async () => {
    if (!canSave || !mood) return
    setError(null)
    setSaveState("saving")
    try {
      await createReflection(mood, noteText.trim())
      haptics.success()
      setSaveState("saved")
      // Hold the "Saved" confirmation for a beat, then return to Today, which refreshes its stats
      setTimeout(() => {
        setNoteText("")
        setMood(null)
        setPickingMood(true)
        setSaveState("idle")
        router.setParams({ mood: undefined })
        router.navigate("/home")
      }, 650)
    } catch (err: any) {
      haptics.error()
      setSaveState("idle")
      if (err?.response?.status === 401) {
        router.replace("/login")
        return
      }
      setError(
        err?.response?.data?.message ||
          (err?.response ? "Couldn't save your reflection. Please try again." : "Can't reach Reflecta. Check your connection and try again.")
      )
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-[#121212]">
      <Screen>
        <Animated.View entering={enter(0, reduceMotion)}><View className="mt-4 mb-8">
          <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight mb-2">Reflect on your day</Text>
          <Text className="text-[#9A9A9A] text-base leading-6">Take a moment to capture what shaped your energy.</Text>
        </View></Animated.View>

        {/* Mood: required. Shown as a compact chip once chosen, tap to change */}
        <Animated.View entering={enter(1, reduceMotion)}><View className="mb-6">
          {pickingMood || !chosen ? (
            <Animated.View key="picker" entering={fadeIn(180)}>
              <Text className="text-[#9A9A9A] text-xs font-semibold tracking-widest mb-3">HOW ARE YOU FEELING?</Text>
              <MoodPicker
                value={mood}
                onChange={(m) => {
                  setMood(m)
                  setPickingMood(false)
                  inputRef.current?.focus()
                }}
              />
            </Animated.View>
          ) : (
            <Animated.View key="chip" entering={fadeIn(180)}>
              <PressableScale
                haptic="selection"
                onPress={() => setPickingMood(true)}
                accessibilityLabel={`Mood: ${chosen.label}. Tap to change`}
                containerStyle={{ alignSelf: "flex-start" }}
                className="flex-row items-center bg-[#1E1E1E] border border-[#2A2A2A] rounded-full pl-2 pr-4 py-2"
              >
                <Text className="text-xl mr-2">{chosen.emoji}</Text>
                <Text className="text-[#E5E5E5] font-semibold">{chosen.label}</Text>
                <Text className="text-[#666666] ml-2">· Change</Text>
              </PressableScale>
            </Animated.View>
          )}
        </View></Animated.View>

        {/* Note */}
        <Animated.View entering={enter(2, reduceMotion)}>
          <Pressable
            onPress={() => inputRef.current?.focus()}
            accessible={false}
            className="bg-[#1E1E1E] rounded-2xl border border-[#2A2A2A] px-4 pt-4 mb-4 min-h-[260px]"
          >
            <TextInput
              ref={inputRef}
              placeholder="What influenced your mood today?"
              placeholderTextColor="#666666"
              accessibilityLabel="Reflection"
              multiline
              value={noteText}
              onChangeText={(t) => {
                setNoteText(t)
                if (error) setError(null)
              }}
              maxLength={MAX_LENGTH}
              editable={saveState === "idle"}
              className="text-[#E5E5E5] text-lg leading-7 flex-1"
              style={{ minHeight: 200, textAlignVertical: "top", padding: 0, outlineStyle: "none" } as any}
            />
            <View className="flex-row justify-between items-center border-t border-[#2A2A2A] py-3 mt-2">
              <Text className="text-[11px] text-[#666666] tracking-widest">ONLY VISIBLE TO YOU</Text>
              <Text className={`text-xs ${counterColor}`}>
                {length}/{MAX_LENGTH}
              </Text>
            </View>
          </Pressable>
        </Animated.View>

        {error && (
          <Animated.View entering={fadeIn(150)}><View className="bg-[#2A1515] border border-[#5A2A2A] rounded-xl px-4 py-3 mb-4">
            <Text className="text-[#F2A7A7] text-sm">{error}</Text>
          </View></Animated.View>
        )}

        <PressableScale
          haptic={false}
          disabled={!canSave}
          onPress={save}
          accessibilityLabel="Save reflection"
          className={`py-4 rounded-2xl items-center ${
            saveState === "saved" ? "bg-[#4E7A5A]" : canSave || saveState === "saving" ? "bg-[#6D5D8B]" : "bg-[#222222]"
          }`}
        >
          {saveState === "saving" ? (
            <ActivityIndicator color="#fff" />
          ) : saveState === "saved" ? (
            <Animated.View entering={fadeIn(150)}><View className="flex-row items-center gap-2">
              <Check color="#fff" width={20} />
              <Text className="text-white font-semibold text-base">Saved</Text>
            </View></Animated.View>
          ) : (
            <Text className={`font-semibold text-base ${canSave ? "text-white" : "text-[#5A5A5A]"}`}>
              {!mood ? "Choose a mood first" : noteText.trim() ? "Save reflection" : "Write something to save"}
            </Text>
          )}
        </PressableScale>
      </Screen>
    </KeyboardAvoidingView>
  )
}
