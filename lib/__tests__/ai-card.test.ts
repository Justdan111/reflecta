import { test } from "node:test"
import assert from "node:assert/strict"
import { aiCard } from "../ai-card.ts"

test("hidden when the server doesn't offer AI", () => {
  assert.equal(aiCard({ available: false, enabled: false }, true), "hidden")
})

test("invites people who haven't opted in, without sending anything", () => {
  assert.equal(aiCard({ available: true, enabled: false }, true), "invite")
})

test("asks for a reflection once opted in and there are entries", () => {
  assert.equal(aiCard({ available: true, enabled: true }, true), "reflection")
})

test("nothing to reflect on in an empty week", () => {
  assert.equal(aiCard({ available: true, enabled: true }, false), "hidden")
  assert.equal(aiCard({ available: true, enabled: false }, false), "hidden")
})

test("hidden while settings are still loading", () => {
  assert.equal(aiCard(null, true), "hidden")
})
