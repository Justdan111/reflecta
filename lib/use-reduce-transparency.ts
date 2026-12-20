import { useEffect, useState } from "react"
import { AccessibilityInfo } from "react-native"

/** True when the user has turned on Reduce Transparency (iOS). Translucent surfaces should go solid. */
export function useReduceTransparency() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    AccessibilityInfo.isReduceTransparencyEnabled?.().then(setReduce).catch(() => {})
    const sub = AccessibilityInfo.addEventListener("reduceTransparencyChanged", setReduce)
    return () => sub.remove()
  }, [])
  return reduce
}
