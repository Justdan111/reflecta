import { useRef, useState } from "react"
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, type TextInputInstance, View } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { ChevronLeft } from "react-native-feather"
import { Screen } from "@/components/ui/screen"
import { PressableScale } from "@/components/ui/pressable-scale"
import { FormError } from "@/components/ui/form-error"
import { MoodPicker } from "@/components/mood-picker"
import { updateReflection } from "@/services/reflection"
import { apiErrorMessage } from "@/lib/errors"
import { haptics } from "@/lib/haptics"
import { clearEditing, getEditing } from "@/lib/reflection-draft"

const MAX_LENGTH = 500

/** Edit an existing reflection. Opened from History, which hands over the entry; only its id is in the route. */
export default function EditReflectionScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{ id?: string }>()
  const inputRef = useRef<TextInputInstance>(null)

  const original = getEditing(params.id)
  const initialMood = original?.mood ?? 0
  const initialNote = original?.note ?? ""
  const [mood, setMood] = useState<number | null>(initialMood >= 1 && initialMood <= 5 ? initialMood : null)
  const [note, setNote] = useState(initialNote)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const length = [...note].length
  const changed = mood !== initialMood || note.trim() !== initialNote.trim()
  const canSave = !!original && !!mood && note.trim().length > 0 && changed && !saving

  const save = async () => {
    if (!canSave || !original || !mood) return
    setError(null)
    setSaving(true)
    try {
      await updateReflection(original.id, mood, note.trim())
      haptics.success()
      clearEditing()
      router.back()
    } catch (err: any) {
      haptics.error()
      setSaving(false)
      if (err?.response?.status === 401) {
        router.replace("/login")
        return
      }
      setError(apiErrorMessage(err, "Couldn't save your changes. Please try again."))
    }
  }

  const header = (
    <View className="flex-row items-center px-6 py-3">
      <PressableScale haptic={false} onPress={() => router.back()} accessibilityLabel="Back" hitSlop={12}>
        <ChevronLeft color="#E5E5E5" />
      </PressableScale>
      <Text className="flex-1 text-center text-[#9A9A9A] text-sm font-semibold tracking-widest mr-6">EDIT REFLECTION</Text>
    </View>
  )

  // Opened without an entry from History, e.g. after a page reload: nothing to edit
  if (!original) {
    return (
      <Screen header={header}>
        <Text className="text-[#9A9A9A] mt-8 mb-6 text-center leading-6">Open the reflection from History to edit it.</Text>
        <PressableScale
          onPress={() => router.replace("/history")}
          accessibilityLabel="Go to History"
          containerStyle={{ alignSelf: "center" }}
          className="bg-[#2A2633] rounded-xl px-5 py-3"
        >
          <Text className="text-[#C9B8E8] font-semibold">Go to History</Text>
        </PressableScale>
      </Screen>
    )
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-[#121212]">
      <Screen header={header}>
        <Text className="text-[#9A9A9A] text-xs font-semibold tracking-widest mt-4 mb-3">MOOD</Text>
        <View className="mb-6">
          <MoodPicker value={mood} onChange={setMood} />
        </View>

        <Pressable
          onPress={() => inputRef.current?.focus()}
          accessible={false}
          className="bg-[#1E1E1E] rounded-2xl border border-[#2A2A2A] px-4 pt-4 mb-4 min-h-[220px]"
        >
          <TextInput
            ref={inputRef}
            accessibilityLabel="Reflection"
            placeholder="What influenced your mood?"
            placeholderTextColor="#666666"
            multiline
            value={note}
            onChangeText={(t) => {
              setNote(t)
              if (error) setError(null)
            }}
            maxLength={MAX_LENGTH}
            editable={!saving}
            className="text-[#E5E5E5] text-lg leading-7 flex-1"
            style={{ minHeight: 160, textAlignVertical: "top", padding: 0, outlineStyle: "none" } as any}
          />
          <View className="flex-row justify-end border-t border-[#2A2A2A] py-3 mt-2">
            <Text className={`text-xs ${length >= MAX_LENGTH ? "text-[#EF4444]" : "text-[#666666]"}`}>
              {length}/{MAX_LENGTH}
            </Text>
          </View>
        </Pressable>

        <FormError message={error} />

        <PressableScale
          haptic={false}
          disabled={!canSave}
          onPress={save}
          accessibilityLabel="Save changes"
          className={`py-4 rounded-2xl items-center ${canSave || saving ? "bg-[#6D5D8B]" : "bg-[#222222]"}`}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className={`font-semibold text-base ${canSave ? "text-white" : "text-[#5A5A5A]"}`}>
              {!note.trim() ? "Write something to save" : changed ? "Save changes" : "No changes yet"}
            </Text>
          )}
        </PressableScale>
      </Screen>
    </KeyboardAvoidingView>
  )
}
