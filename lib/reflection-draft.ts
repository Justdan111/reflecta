import type { ReflectionItem } from "@/services/reflection"

/**
 * Holds the reflection being edited while navigating History → Edit.
 * Only the id goes in the route: on web, route params end up in the URL, and a
 * journal entry must never land in browser history, sync or server logs.
 */
let current: ReflectionItem | null = null

export function setEditing(item: ReflectionItem) {
  current = item
}

/** The reflection to edit, if it matches the id in the route. */
export function getEditing(id: string | undefined): ReflectionItem | null {
  return current && current.id === id ? current : null
}

export function clearEditing() {
  current = null
}
