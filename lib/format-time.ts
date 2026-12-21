/** 21, 30 → "9:30 PM" */
export function formatTime(hour: number, minute: number): string {
  const suffix = hour < 12 ? "AM" : "PM"
  const h = hour % 12 === 0 ? 12 : hour % 12
  return `${h}:${String(minute).padStart(2, "0")} ${suffix}`
}
