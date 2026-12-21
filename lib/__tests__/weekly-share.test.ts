import { test } from "node:test"
import assert from "node:assert/strict"
import { weeklyShareText } from "../weekly-share.ts"

const week = {
  weeklyData: [
    { day: "Mon", mood: 4 },
    { day: "Tue", mood: null },
    { day: "Wed", mood: 5 },
  ],
  dateRange: "Dec 15 – Dec 21",
  avgMood: "4.5",
  topEmotion: "Calm",
  reflections: "2 Posts",
  streak: "3 Days",
  insight: "You wrote about work stress on Tuesday and Wednesday.",
}

test("shares the week's numbers", () => {
  const text = weeklyShareText(week)!
  assert.match(text, /Dec 15 – Dec 21/)
  assert.match(text, /Average mood: 4\.5/)
  assert.match(text, /Top emotion: Calm/)
  assert.match(text, /Reflections: 2/)
  assert.match(text, /Streak: 3 days/)
})

test("never includes the insight, which is drawn from private notes", () => {
  assert.doesNotMatch(weeklyShareText(week)!, /work stress/)
})

test("returns null for a week with nothing logged", () => {
  const empty = { ...week, weeklyData: week.weeklyData.map((d) => ({ ...d, mood: null })) }
  assert.equal(weeklyShareText(empty), null)
})
