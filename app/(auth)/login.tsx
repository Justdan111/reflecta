import { useRef, useState } from "react"
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, type TextInputInstance, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import Animated, { useReducedMotion } from "react-native-reanimated"
import { login } from "@/services/auth"
import { TextField } from "@/components/ui/text-field"
import { FormError } from "@/components/ui/form-error"
import { PressableScale } from "@/components/ui/pressable-scale"
import { emailError } from "@/lib/validation"
import { apiErrorMessage } from "@/lib/errors"
import { enter } from "@/lib/motion"
import { haptics } from "@/lib/haptics"

export default function LoginScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const passwordRef = useRef<TextInputInstance>(null)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [emailTouched, setEmailTouched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const emailProblem = emailTouched ? emailError(email) : undefined
  const canSubmit = !emailError(email) && password.length > 0 && !loading

  const handleLogin = async () => {
    setEmailTouched(true)
    if (!canSubmit) return
    setFormError(null)
    setLoading(true)
    try {
      await login(email.trim(), password)
      haptics.success()
      router.replace("/home")
    } catch (err) {
      haptics.error()
      setFormError(apiErrorMessage(err, "Please check your details and try again."))
      setLoading(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-[#0A0A0A]">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 16 }} keyboardShouldPersistTaps="handled">
          <Animated.View entering={enter(0, reduceMotion)}><View className="mt-12 mb-10">
            <Text className="text-[#8D7DAB] text-5xl font-bold tracking-tighter mb-3">Reflecta</Text>
            <Text className="text-white text-3xl font-bold tracking-tight mb-2">Welcome back</Text>
            <Text className="text-[#9A9A9A] text-base">Continue your reflection journey</Text>
          </View></Animated.View>

          <Animated.View entering={enter(1, reduceMotion)} style={{ flex: 1 }}><View className="flex-1">
            <FormError message={formError} />

            <TextField
              label="Email"
              value={email}
              onChangeText={(t) => {
                setEmail(t)
                setFormError(null)
              }}
              onBlur={() => setEmailTouched(true)}
              error={emailProblem}
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <TextField
              ref={passwordRef}
              label="Password"
              value={password}
              onChangeText={(t) => {
                setPassword(t)
                setFormError(null)
              }}
              placeholder="Enter your password"
              secureToggle
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
            />

            <Pressable className="self-end mb-6" hitSlop={8} accessibilityRole="button">
              <Text className="text-[#8D7DAB] text-sm font-semibold">Forgot password?</Text>
            </Pressable>

            <PressableScale
              haptic={false}
              onPress={handleLogin}
              disabled={loading}
              accessibilityLabel="Sign in"
              className={`py-4 rounded-2xl mb-6 items-center ${canSubmit || loading ? "bg-[#6D5D8B]" : "bg-[#2A2A2A]"}`}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className={`font-semibold text-lg ${canSubmit ? "text-white" : "text-[#777777]"}`}>Sign In</Text>
              )}
            </PressableScale>

            <View className="flex-row justify-center items-center">
              <Text className="text-[#9A9A9A] text-sm">Don&apos;t have an account? </Text>
              <Pressable onPress={() => router.push("/signup")} hitSlop={8} accessibilityRole="link">
                <Text className="text-[#8D7DAB] text-sm font-semibold">Sign Up</Text>
              </Pressable>
            </View>
          </View></Animated.View>

          <Animated.View entering={enter(2, reduceMotion)}><View className="mt-10 mb-2">
            <View className="bg-[#141414] rounded-2xl p-4 border border-[#232323]">
              <View className="flex-row items-center mb-2">
                <Text className="text-xl mr-2">🔒</Text>
                <Text className="text-[#E5E5E5] text-sm font-semibold">Your privacy matters</Text>
              </View>
              <Text className="text-[#9A9A9A] text-xs leading-5">
                Your reflections are private to your account. Only you can see them when you&apos;re signed in.
              </Text>
            </View>
          </View></Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
