import { useState } from "react"
import { ActivityIndicator, KeyboardAvoidingView, Platform, Text, View } from "react-native"
import { useRouter } from "expo-router"
import { ChevronLeft } from "react-native-feather"
import { Screen } from "@/components/ui/screen"
import { PressableScale } from "@/components/ui/pressable-scale"
import { TextField } from "@/components/ui/text-field"
import { FormError } from "@/components/ui/form-error"
import { deleteAccount } from "@/services/auth"
import { apiErrorMessage } from "@/lib/errors"
import { haptics } from "@/lib/haptics"

/** Permanently delete the account. The password is required, even when signed in. */
export default function DeleteAccountScreen() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canDelete = password.length > 0 && !deleting

  const submit = async () => {
    if (!canDelete) return
    setError(null)
    setDeleting(true)
    try {
      await deleteAccount(password)
      haptics.success()
      router.replace("/login")
    } catch (err: any) {
      haptics.error()
      setDeleting(false)
      setError(
        err?.response?.status === 403
          ? "That password isn't right."
          : apiErrorMessage(err, "Couldn't delete your account. Please try again.")
      )
    }
  }

  const header = (
    <View className="flex-row items-center px-6 py-3">
      <PressableScale haptic={false} onPress={() => router.back()} accessibilityLabel="Back" hitSlop={12}>
        <ChevronLeft color="#E5E5E5" />
      </PressableScale>
      <Text className="flex-1 text-center text-[#9A9A9A] text-sm font-semibold tracking-widest mr-6">DELETE ACCOUNT</Text>
    </View>
  )

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 bg-[#121212]">
      <Screen header={header}>
        <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight mt-4 mb-3">Delete your account?</Text>
        <Text className="text-[#9A9A9A] text-base leading-6 mb-6">
          This permanently deletes your account and every reflection you&apos;ve saved. It can&apos;t be undone.
        </Text>

        <View className="bg-[#1E1E1E] rounded-2xl border border-[#2A2A2A] p-5 mb-6">
          <Text className="text-[#E5E5E5] font-semibold mb-1">Want to keep your reflections?</Text>
          <Text className="text-[#9A9A9A] text-sm leading-5 mb-3">Export them first from Settings → Export Data.</Text>
          <PressableScale
            onPress={() => router.navigate("/settings")}
            accessibilityLabel="Go to Settings to export"
            containerStyle={{ alignSelf: "flex-start" }}
            className="bg-[#2A2633] rounded-xl px-4 py-2"
          >
            <Text className="text-[#C9B8E8] font-semibold">Back to Settings</Text>
          </PressableScale>
        </View>

        <TextField
          label="Password"
          placeholder="Enter your password to confirm"
          placeholderTextColor="#666666"
          value={password}
          onChangeText={(t) => {
            setPassword(t)
            if (error) setError(null)
          }}
          secureTextEntry
          secureToggle
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={submit}
          editable={!deleting}
        />

        <View className="mt-5">
          <FormError message={error} />
        </View>

        <PressableScale
          haptic="medium"
          disabled={!canDelete}
          onPress={submit}
          accessibilityLabel="Delete my account permanently"
          className={`py-4 rounded-2xl items-center ${canDelete || deleting ? "bg-[#B33A3A]" : "bg-[#222222]"}`}
        >
          {deleting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className={`font-semibold text-base ${canDelete ? "text-white" : "text-[#5A5A5A]"}`}>
              Delete my account permanently
            </Text>
          )}
        </PressableScale>
      </Screen>
    </KeyboardAvoidingView>
  )
}
