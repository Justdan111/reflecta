import { useEffect, useRef, useState } from "react"
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, type TextInputInstance, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated"
import { Check, ChevronLeft } from "react-native-feather"
import { register } from "@/services/auth"
import { TextField } from "@/components/ui/text-field"
import { FormError } from "@/components/ui/form-error"
import { PressableScale } from "@/components/ui/pressable-scale"
import { emailError, newPasswordError } from "@/lib/validation"
import { apiErrorMessage } from "@/lib/errors"
import { enter, spring } from "@/lib/motion"
import { haptics } from "@/lib/haptics"

function Checkbox({ checked }: { checked: boolean }) {
  const reduceMotion = useReducedMotion()
  const progress = useSharedValue(checked ? 1 : 0)
  useEffect(() => {
    // A small overshoot as the tick lands: the tap committed a choice
    progress.value = withSpring(checked ? 1 : 0, checked ? spring.bouncy : spring.default)
  }, [checked, progress])
  const tickStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: reduceMotion ? [] : [{ scale: 0.5 + progress.value * 0.5 }],
  }))
  return (
    <View className={`w-5 h-5 rounded-md border-2 mr-3 mt-0.5 items-center justify-center ${checked ? "bg-[#6D5D8B] border-[#6D5D8B]" : "border-[#666666]"}`}>
      <Animated.View style={tickStyle}>
        <Check color="#fff" width={12} height={12} strokeWidth={3} />
      </Animated.View>
    </View>
  )
}

export default function SignupScreen() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const emailRef = useRef<TextInputInstance>(null)
  const passwordRef = useRef<TextInputInstance>(null)
  const confirmRef = useRef<TextInputInstance>(null)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [touched, setTouched] = useState({ name: false, email: false, password: false, confirm: false })
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const touch = (field: keyof typeof touched) => setTouched((t) => ({ ...t, [field]: true }))

  const problems = {
    name: name.trim() ? undefined : "Enter your name",
    email: emailError(email),
    password: newPasswordError(password),
    confirm: confirmPassword && confirmPassword !== password ? "Passwords don't match" : !confirmPassword ? "Confirm your password" : undefined,
  }
  const valid = !problems.name && !problems.email && !problems.password && !problems.confirm
  const canSubmit = valid && agreedToTerms && !loading

  const handleSignup = async () => {
    setTouched({ name: true, email: true, password: true, confirm: true })
    if (!canSubmit) {
      if (valid && !agreedToTerms) setFormError("Please accept the Privacy Policy to continue.")
      haptics.error()
      return
    }
    setFormError(null)
    setLoading(true)
    try {
      await register(name.trim(), email.trim(), password)
      haptics.success()
      router.replace("/home")
    } catch (err) {
      haptics.error()
      setFormError(apiErrorMessage(err, "Could not create your account. Please try again."))
      setLoading(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-[#0A0A0A]">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 16 }} keyboardShouldPersistTaps="handled">
          <PressableScale haptic={false} onPress={() => router.back()} accessibilityLabel="Back" hitSlop={12} containerStyle={{ alignSelf: "flex-start", marginBottom: 24 }}>
            <ChevronLeft color="#E5E5E5" />
          </PressableScale>

          <Animated.View entering={enter(0, reduceMotion)}><View className="mb-8">
            <Text className="text-[#8D7DAB] text-5xl font-bold tracking-tighter mb-3">Reflecta</Text>
            <Text className="text-white text-3xl font-bold tracking-tight mb-2">Create account</Text>
            <Text className="text-[#9A9A9A] text-base">Start your journey to better self-awareness</Text>
          </View></Animated.View>

          <Animated.View entering={enter(1, reduceMotion)}>
            <FormError message={formError} />

            <TextField
              label="Name"
              value={name}
              onChangeText={setName}
              onBlur={() => touch("name")}
              error={touched.name ? problems.name : undefined}
              placeholder="Your name"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailRef.current?.focus()}
            />
            <TextField
              ref={emailRef}
              label="Email"
              value={email}
              onChangeText={(t) => {
                setEmail(t)
                setFormError(null)
              }}
              onBlur={() => touch("email")}
              error={touched.email ? problems.email : undefined}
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
              onChangeText={setPassword}
              onBlur={() => touch("password")}
              error={touched.password ? problems.password : undefined}
              hint={password.length >= 8 ? "✓ At least 8 characters" : "At least 8 characters"}
              placeholder="Create a password"
              secureToggle
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => confirmRef.current?.focus()}
            />
            <TextField
              ref={confirmRef}
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onBlur={() => touch("confirm")}
              // Flag a mismatch as soon as it's clear, without waiting for blur
              error={
                touched.confirm || (confirmPassword.length >= password.length && confirmPassword.length > 0)
                  ? problems.confirm
                  : undefined
              }
              placeholder="Confirm your password"
              secureToggle
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={handleSignup}
            />

            <Pressable
              onPress={() => {
                haptics.selection()
                setAgreedToTerms((v) => !v)
                setFormError(null)
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreedToTerms }}
              aria-checked={agreedToTerms}
              accessibilityLabel="I agree to the Privacy Policy"
              hitSlop={8}
              className="flex-row items-start mt-1"
            >
              <Checkbox checked={agreedToTerms} />
              <Text className="text-[#9A9A9A] text-sm leading-5 flex-1">I agree to the Privacy Policy</Text>
            </Pressable>
            {/* A separate control, so reading the policy doesn't also tick the box */}
            <Pressable
              onPress={() => router.push("/privacy")}
              accessibilityRole="link"
              hitSlop={8}
              className="self-start ml-8 mt-1 mb-6"
            >
              <Text className="text-[#8D7DAB] text-sm font-semibold">Read the Privacy Policy</Text>
            </Pressable>

            <PressableScale
              haptic={false}
              onPress={handleSignup}
              disabled={loading}
              accessibilityLabel="Create account"
              className={`py-4 rounded-2xl mb-6 items-center ${canSubmit || loading ? "bg-[#6D5D8B]" : "bg-[#2A2A2A]"}`}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className={`font-semibold text-lg ${canSubmit ? "text-white" : "text-[#777777]"}`}>Create Account</Text>
              )}
            </PressableScale>

            <View className="flex-row justify-center items-center mb-8">
              <Text className="text-[#9A9A9A] text-sm">Already have an account? </Text>
              <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="link">
                <Text className="text-[#8D7DAB] text-sm font-semibold">Sign In</Text>
              </Pressable>
            </View>
          </Animated.View>

          <Animated.View entering={enter(2, reduceMotion)}><View className="mb-8">
            <View className="bg-[#141414] rounded-2xl p-4 border border-[#232323]">
              <View className="flex-row items-center mb-2">
                <Text className="text-xl mr-2">🔒</Text>
                <Text className="text-[#E5E5E5] text-sm font-semibold">Private to your account</Text>
              </View>
              <Text className="text-[#9A9A9A] text-xs leading-5">
                Your reflections are saved to your Reflecta account, so they&apos;re there whenever you sign in. Only you can see them in the app.
              </Text>
            </View>
          </View></Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
