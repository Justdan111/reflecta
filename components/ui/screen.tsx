import { useCallback, useState, type ReactNode } from "react"
import { RefreshControl, ScrollView, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs"

interface ScreenProps {
  children: ReactNode
  /** Pull-to-refresh handler; shows the system refresh control when given */
  onRefresh?: () => Promise<unknown>
  /** Content pinned above the scroll view, e.g. a header */
  header?: ReactNode
}

/**
 * Standard tab screen: safe-area aware, scrolls under the translucent tab bar,
 * with optional pull-to-refresh.
 */
export function Screen({ children, onRefresh, header }: ScreenProps) {
  const tabBarHeight = useBottomTabBarHeight()
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = useCallback(async () => {
    if (!onRefresh) return
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }, [onRefresh])

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      {header}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: tabBarHeight + 24 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#9A9A9A" />
          ) : undefined
        }
      >
        <View>{children}</View>
      </ScrollView>
    </SafeAreaView>
  )
}
