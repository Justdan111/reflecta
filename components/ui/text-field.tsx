import { forwardRef, useState } from "react"
import { Pressable, Text, TextInput, type TextInputInstance, View, type TextInputProps } from "react-native"
import Animated from "react-native-reanimated"
import { fadeIn } from "@/lib/motion"
import { Eye, EyeOff } from "react-native-feather"

interface TextFieldProps extends TextInputProps {
  label: string
  /** Shown under the field in red; also marks the field invalid */
  error?: string
  /** Shown under the field when there is no error */
  hint?: string
  /** Adds a show/hide toggle */
  secureToggle?: boolean
}

/** Labelled input with an instant focus state, inline error/hint, and an optional show-password toggle. */
export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  { label, error, hint, secureToggle, onFocus, onBlur, ...input },
  ref
) {
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(true)

  const border = error ? "border-[#EF4444]" : focused ? "border-[#6D5D8B]" : "border-[#2A2A2A]"

  return (
    <View className="mb-5">
      <Text className="text-[#E5E5E5] text-sm font-medium mb-2 ml-1">{label}</Text>
      <View className={`bg-[#1A1A1A] rounded-2xl border px-4 flex-row items-center ${border}`}>
        <TextInput
          ref={ref}
          placeholderTextColor="#666666"
          className="text-white text-base flex-1 py-4"
          style={{ outlineStyle: "none" } as any}
          accessibilityLabel={label}
          secureTextEntry={secureToggle ? hidden : input.secureTextEntry}
          onFocus={(e) => {
            setFocused(true)
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            onBlur?.(e)
          }}
          {...input}
        />
        {secureToggle && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            {hidden ? <Eye color="#666666" width={20} /> : <EyeOff color="#666666" width={20} />}
          </Pressable>
        )}
      </View>
      {error ? (
        <Animated.View entering={fadeIn(150)}>
          <Text className="text-[#EF4444] text-xs mt-2 ml-1">{error}</Text>
        </Animated.View>
      ) : hint ? (
        <Text className="text-[#666666] text-xs mt-2 ml-1">{hint}</Text>
      ) : null}
    </View>
  )
})
