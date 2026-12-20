import { useCallback, useState } from "react"
import { useFocusEffect } from "expo-router"
import { apiErrorMessage } from "@/lib/errors"

/**
 * Loads data whenever the screen comes into focus, so it's never stale after
 * a reflection is saved elsewhere. `fetcher` must be stable (e.g. a module function).
 */
export function useFocusedData<T>(fetcher: () => Promise<T>, errorFallback: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    try {
      setError(null)
      setData(await fetcher())
    } catch (err) {
      setError(apiErrorMessage(err, errorFallback))
    } finally {
      setLoading(false)
    }
  }, [fetcher, errorFallback])

  useFocusEffect(
    useCallback(() => {
      reload()
    }, [reload])
  )

  return { data, error, loading, reload }
}
