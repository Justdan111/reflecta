import * as Haptics from "expo-haptics"
import { Platform } from "react-native"

// Haptics only where they mean something: a selection, a commit, a success or an error.
const enabled = Platform.OS === "ios" || Platform.OS === "android"

export const haptics = {
  selection: () => enabled && Haptics.selectionAsync().catch(() => {}),
  light: () => enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
  medium: () => enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}),
  success: () => enabled && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  error: () => enabled && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
}
