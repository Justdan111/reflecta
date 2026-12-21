import { useCallback, useState, type ReactNode } from "react"
import { RefreshControl, ScrollView, View } from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"

// Height of the tab bar above the bottom safe area (the platform standard).
// Expo Router 58 bundles React Navigation, so the separate bottom-tabs hook no longer sees its context.
const TAB_BAR_HEIGHT = 49

/** Bottom padding that keeps scrolling content clear of the translucent tab bar. */
export function useTabBarPadding() {
  return TAB_BAR_HEIGHT + useSafeAreaInsets().bottom + 24
}

interface ScreenProps {
  children: ReactNode
  /** Pull-to-refresh handler; shows the system refresh control when given */
  onRefresh?: () => Promise<unknown>
  /** Content pinned above the scroll view, e.g. a header */
  header?: ReactNode
  /** False for screens shown outside the tabs, such as Privacy Policy opened from signup */
  withTabBar?: boolean
}

/**
 * Standard tab screen: safe-area aware, scrolls under the translucent tab bar,
 * with optional pull-to-refresh.
 */
export function Screen({ children, onRefresh, header, withTabBar = true }: ScreenProps) {
  const tabBarPadding = useTabBarPadding()
  const insets = useSafeAreaInsets()
  const bottomPadding = withTabBar ? tabBarPadding : insets.bottom + 24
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
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: bottomPadding }}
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
