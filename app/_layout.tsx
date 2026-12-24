import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "../global.css";

export default function RootLayout() {
  return (
    <>
    {/* The app is always dark, so the clock and battery must always be light */}
    <StatusBar style="light" />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#121212" } }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tab)" />
    </Stack>
    </>
  );
}
