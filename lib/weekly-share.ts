import type { WeeklySummary } from "../services/reflection"

/**
 * Text for sharing a week from the Weekly screen, or null when nothing was logged.
 * Only the numbers go out: the insight is drawn from the person's notes, so it stays private.
 */
export function weeklyShareText(week: WeeklySummary): string | null {
  if (!week.weeklyData.some((d) => d.mood !== null)) return null

  const count = parseInt(week.reflections, 10) || 0
  const streak = parseInt(week.streak, 10) || 0
  return [
    `My week on Reflecta (${week.dateRange})`,
    `Average mood: ${week.avgMood}`,
    `Top emotion: ${week.topEmotion}`,
    `Reflections: ${count}`,
    `Streak: ${streak} day${streak === 1 ? "" : "s"}`,
  ].join("\n")
}
