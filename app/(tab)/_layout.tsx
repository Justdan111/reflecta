import { Redirect, Tabs } from "expo-router"
import { useEffect, useState } from "react"
import { Platform, StyleSheet, View, type ColorValue } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { BlurView } from "expo-blur"
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated"
import { storage } from "@/lib/storage"
import { spring } from "@/lib/motion"
import { haptics } from "@/lib/haptics"
import { useReduceTransparency } from "@/lib/use-reduce-transparency"
import { AppLock } from "@/components/app-lock"

type IconName = keyof typeof Ionicons.glyphMap

function TabIcon({ name, color, size, focused }: { name: IconName; color: ColorValue; size: number; focused: boolean }) {
  const reduceMotion = useReducedMotion()
  const scale = useSharedValue(focused ? 1.08 : 1)

  useEffect(() => {
    scale.value = withSpring(focused ? 1.08 : 1, spring.default)
  }, [focused, scale])

  const style = useAnimatedStyle(() => ({ transform: reduceMotion ? [] : [{ scale: scale.value }] }))

  return (
    <Animated.View style={style}>
      <Ionicons name={focused ? name : (`${name}-outline` as IconName)} size={size} color={typeof color === "string" ? color : undefined} />
    </Animated.View>
  )
}

/** Translucent material the content scrolls under; solid when Reduce Transparency is on (and on Android). */
function TabBarBackground() {
  const reduceTransparency = useReduceTransparency()
  if (reduceTransparency || Platform.OS === "android") {
    return <View style={[StyleSheet.absoluteFill, { backgroundColor: "#141414" }]} />
  }
  return <BlurView tint="dark" intensity={70} style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(18,18,18,0.55)" }]} />
}

export default function TabsLayout() {
  const [isAuth, setIsAuth] = useState<boolean | null>(null)

  useEffect(() => {
    storage.getItem("token").then((token) => setIsAuth(!!token))
  }, [])

  if (isAuth === null) return null
  if (!isAuth) return <Redirect href="/(auth)/login" />

  return (
    <AppLock>
    <Tabs
      // Back returns to the screen you came from (History → Edit → History), not to Today
      backBehavior="history"
      screenListeners={{ tabPress: () => haptics.selection() }}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopColor: "rgba(255,255,255,0.08)",
          elevation: 0,
        },
        tabBarBackground: () => <TabBarBackground />,
        tabBarActiveTintColor: "#B5A6D6",
        tabBarInactiveTintColor: "#6B6B6B",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", letterSpacing: 0.2 },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Today",
          tabBarIcon: (p) => <TabIcon name="sunny" {...p} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: "Journal",
          tabBarIcon: (p) => <TabIcon name="create" {...p} />,
        }}
      />
      <Tabs.Screen name="weekly" options={{ title: "Weekly", href: null }} />
      <Tabs.Screen name="history" options={{ title: "History", href: null }} />
      <Tabs.Screen name="edit" options={{ title: "Edit reflection", href: null }} />
      <Tabs.Screen name="delete-account" options={{ title: "Delete account", href: null }} />
      <Tabs.Screen name="reminder" options={{ title: "Daily reminder", href: null }} />
      <Tabs.Screen name="ai-reflections" options={{ title: "AI reflections", href: null }} />
      <Tabs.Screen
        name="insights"
        options={{
          title: "Insights",
          tabBarIcon: (p) => <TabIcon name="analytics" {...p} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: (p) => <TabIcon name="settings" {...p} />,
        }}
      />
    </Tabs>
    </AppLock>
  )
}
