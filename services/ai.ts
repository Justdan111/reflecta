import api from "@/lib/api"
import type { AISettings } from "@/lib/ai-card"

export type { AISettings }

export interface WeeklyReflection {
  /** null when there are no entries this week */
  summary: string | null
  generatedAt?: string
  entryCount: number
}

export async function getAISettings(): Promise<AISettings> {
  const res = await api.get<AISettings>("/user/me/ai")
  return res.data
}

/** Opting out also deletes any saved AI reflection on the server. */
export async function setAIEnabled(enabled: boolean): Promise<void> {
  await api.put("/user/me/ai", { enabled })
}

/** Sends this week's entries to the AI (only after opting in) and returns its reflection. */
export async function getWeeklyReflection(): Promise<WeeklyReflection> {
  const res = await api.get<WeeklyReflection>("/reflections/weekly/reflection", { timeout: 100_000 })
  return res.data
}
