export interface AISettings {
  /** The person opted in to AI reflections */
  enabled: boolean
  /** The server has AI configured at all */
  available: boolean
}

/**
 * What the Weekly screen shows in its AI slot. Only "reflection" sends anything:
 * the invite is just a link to the explanation and opt-in screen.
 */
export function aiCard(settings: AISettings | null, hasEntries: boolean): "hidden" | "invite" | "reflection" {
  if (!settings?.available || !hasEntries) return "hidden"
  return settings.enabled ? "reflection" : "invite"
}
