import { Platform } from "react-native"
import { FadeIn, FadeInDown, ReduceMotion, type WithSpringConfig } from "react-native-reanimated"

// Reanimated's web layout animations pin an element with position:absolute if it re-renders
// mid-animation, which breaks layout. Entrances run on iOS/Android only; web renders statically.
const layoutAnimations = Platform.OS !== "web"

/**
 * Spring presets, following Apple's "damping ratio + response" model.
 * Springs start from the current on-screen value, so every animation can be interrupted.
 */
export const spring = {
  /** Default for UI motion: critically damped (no overshoot), ~0.35s response */
  default: { dampingRatio: 1, duration: 350 } satisfies WithSpringConfig,
  /** Press feedback: fast and critically damped */
  press: { dampingRatio: 1, duration: 180 } satisfies WithSpringConfig,
  /** Slight overshoot. Only for moments that carry momentum or celebrate a commit */
  bouncy: { dampingRatio: 0.8, duration: 400 } satisfies WithSpringConfig,
}

/**
 * Entrance for the index-th element of a screen: a short rise and fade, with a small
 * stagger capped at 160ms so content never waits long to appear.
 * With Reduce Motion on, it becomes a plain cross-fade.
 */
export function enter(index = 0, reduceMotion = false) {
  if (!layoutAnimations) return undefined
  const delay = Math.min(index * 40, 160)
  if (reduceMotion) return FadeIn.duration(200).delay(delay).reduceMotion(ReduceMotion.Never)
  return FadeInDown.duration(320).delay(delay).withInitialValues({ transform: [{ translateY: 12 }] })
}

/** A short fade-in for content that swaps in place (errors, confirmations). */
export function fadeIn(ms = 180) {
  return layoutAnimations ? FadeIn.duration(ms) : undefined
}
