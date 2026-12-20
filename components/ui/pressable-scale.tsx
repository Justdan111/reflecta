import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native"
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated"
import { spring } from "@/lib/motion"
import { haptics } from "@/lib/haptics"

type HapticKind = keyof typeof haptics | false

interface PressableScaleProps extends Omit<PressableProps, "style"> {
  /** Styles for the pressable itself (background, padding, layout) */
  style?: StyleProp<ViewStyle>
  className?: string
  /** Layout for the outer animated wrapper, e.g. { alignSelf: "flex-start" } so it scales around the button's own center */
  containerStyle?: StyleProp<ViewStyle>
  /** How far to shrink while pressed */
  scaleTo?: number
  /** Haptic played when the press commits; false for none */
  haptic?: HapticKind
}

/**
 * A button that responds the instant a finger touches it (scale on press-in, not on release),
 * springs back from wherever it is if the press is released or cancelled, and plays a haptic
 * when the press commits. With Reduce Motion on it dims instead of scaling.
 *
 * The scale lives on an outer Animated.View and the classes on a plain Pressable inside it,
 * because Reanimated components don't receive NativeWind classes on web.
 */
export function PressableScale({
  scaleTo = 0.97,
  haptic = "light",
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  style,
  containerStyle,
  children,
  hitSlop = 8,
  ...rest
}: PressableScaleProps) {
  const reduceMotion = useReducedMotion()
  const pressed = useSharedValue(0)

  const animatedStyle = useAnimatedStyle(() =>
    reduceMotion
      ? { opacity: 1 - pressed.value * 0.35 }
      : { transform: [{ scale: 1 - pressed.value * (1 - scaleTo) }] }
  )

  return (
    <Animated.View style={[animatedStyle, containerStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        hitSlop={hitSlop}
        onPressIn={(e) => {
          pressed.value = withSpring(1, spring.press)
          onPressIn?.(e)
        }}
        onPressOut={(e) => {
          pressed.value = withSpring(0, spring.default)
          onPressOut?.(e)
        }}
        onPress={(e) => {
          if (haptic) haptics[haptic]()
          onPress?.(e)
        }}
        style={style}
        {...rest}
      >
        {children}
      </Pressable>
    </Animated.View>
  )
}
