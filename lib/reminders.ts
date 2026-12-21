import { Platform } from "react-native"
import * as Notifications from "expo-notifications"
import { storage } from "./storage"

/** A daily check-in reminder, in the device's local time. */
export interface Reminder {
  hour: number
  minute: number
}

const KEY = "pref.reminder"
const CHANNEL = "daily-reminder"

/** Scheduled local notifications only exist in the iOS and Android apps. */
export const remindersSupported = Platform.OS !== "web"

if (remindersSupported) {
  // Show the reminder even if it fires while the app is open
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })
}

export async function getReminder(): Promise<Reminder | null> {
  const raw = await storage.getItem(KEY)
  if (!raw) return null
  try {
    const r = JSON.parse(raw) as Reminder
    return Number.isInteger(r.hour) && Number.isInteger(r.minute) ? r : null
  } catch {
    return null
  }
}

/**
 * Schedules the reminder every day at the given time, replacing any earlier one.
 * Returns "denied" when the person hasn't allowed notifications.
 */
export async function enableReminder(time: Reminder): Promise<"on" | "denied"> {
  let { status, canAskAgain } = await Notifications.getPermissionsAsync()
  if (status !== "granted" && canAskAgain) {
    ;({ status } = await Notifications.requestPermissionsAsync())
  }
  if (status !== "granted") return "denied"

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Daily reminder",
      importance: Notifications.AndroidImportance.DEFAULT,
    })
  }
  await Notifications.cancelAllScheduledNotificationsAsync()
  await Notifications.scheduleNotificationAsync({
    // Generic on purpose: it shows on the lock screen, so it never carries anything personal
    content: { title: "Time to reflect", body: "How are you feeling today? Take a minute to check in." },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: time.hour, minute: time.minute, channelId: CHANNEL },
  })
  await storage.setItem(KEY, JSON.stringify(time))
  return "on"
}

export async function disableReminder(): Promise<void> {
  if (remindersSupported) await Notifications.cancelAllScheduledNotificationsAsync()
  await storage.deleteItem(KEY)
}
