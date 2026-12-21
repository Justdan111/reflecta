import { test } from "node:test"
import assert from "node:assert/strict"
import { formatTime } from "../format-time.ts"

test("formats evening times on a 12-hour clock", () => {
  assert.equal(formatTime(21, 30), "9:30 PM")
})

test("midnight and noon read as 12, not 0", () => {
  assert.equal(formatTime(0, 0), "12:00 AM")
  assert.equal(formatTime(12, 5), "12:05 PM")
})

test("morning times keep AM and pad minutes", () => {
  assert.equal(formatTime(7, 0), "7:00 AM")
})
