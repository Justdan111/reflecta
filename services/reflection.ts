import api from "@/lib/api";

// Types
export interface Reflection {
  id: string;
  mood: number;
  note: string;
  createdAt: string;
  userId: string;
}

export interface WeeklyDayData {
  day: string;
  /** Average mood (1–5) for the day, or null when nothing was logged */
  mood: number | null;
}

export interface WeeklySummary {
  weeklyData: WeeklyDayData[];
  dateRange: string;
  avgMood: string;
  topEmotion: string;
  reflections: string;
  streak: string;
  insight: string;
}

export interface MoodDistributionItem {
  day: string;
  /** Average mood for this weekday over the last 8 weeks as 0–100, or null when nothing was logged */
  value: number | null;
  color: string;
}

/** This week's average mood compared with last week's */
export interface MoodChange {
  value: string;
  title: string;
  description: string;
}

export interface Insights {
  moodDistribution: MoodDistributionItem[];
  moodChange: MoodChange;
  /** A reflection question chosen from the user's recent mood trend */
  prompt: string;
}

export async function createReflection(
  mood: number,
  note: string
): Promise<Reflection> {
  // Validate mood is between 1-5
  if (mood < 1 || mood > 5) {
    throw new Error("Mood must be between 1 and 5");
  }

  // Validate note length
  if (note.length > 500) {
    throw new Error("Note must be 500 characters or less");
  }

  const res = await api.post<Reflection>("/reflections", { mood, note });
  return res.data;
}

export async function getWeeklySummary(): Promise<WeeklySummary> {
  const res = await api.get<WeeklySummary>("/reflections/weekly");
  return res.data;
}

export async function getInsights(): Promise<Insights> {
  const res = await api.get<Insights>("/reflections/insights");
  return res.data;
}
