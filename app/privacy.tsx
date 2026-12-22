import { Linking, Text, View } from "react-native"
import { Screen } from "@/components/ui/screen"
import { PageHeader } from "@/components/ui/page-header"
import { SUPPORT_URL } from "@/lib/links"

function Part({ title, children }: { title: string; children: string[] }) {
  return (
    <View className="mb-7">
      <Text className="text-white text-lg font-semibold tracking-tight mb-2">{title}</Text>
      {children.map((line) => (
        <Text key={line} className="text-[#9A9A9A] text-[15px] leading-6 mb-2">
          {line}
        </Text>
      ))}
    </View>
  )
}

/** Plain-language privacy policy. Reachable before signing in, from the signup screen. */
export default function PrivacyScreen() {
  return (
    <Screen header={<PageHeader title="PRIVACY POLICY" />} withTabBar={false}>
      <Text className="text-[#E5E5E5] text-3xl font-bold tracking-tight mt-4 mb-2">Your privacy</Text>
      <Text className="text-[#9A9A9A] text-base leading-6 mb-8">What Reflecta keeps, who can see it, and how to take it back.</Text>

      <Part title="What we store">
        {[
          "Your account: your name, your email address, and your password, which is stored only as a one-way hash, never as the password itself.",
          "Your reflections: the mood, note and date of each check-in you save.",
        ]}
      </Part>

      <Part title="Where it lives and who can see it">
        {[
          "Your account and reflections are stored on Reflecta's server so they're there when you sign in on another device.",
          "Only you can see your reflections in the app. They are not end-to-end encrypted, so the people who run the server could technically read them. We don't read them, sell them or share them.",
          "The server's logs record each request's time, network address and the page it asked for, to keep the service secure. They never contain what you write.",
        ]}
      </Part>

      <Part title="What stays on your device">
        {[
          "Your sign-in session, kept in the device's secure storage (in the browser, it's cleared when you close the tab).",
          "Your daily reminder time and whether Biometric Lock is on. Signing out removes them.",
          "Reminders are scheduled on your device; nothing about them is sent anywhere.",
        ]}
      </Part>

      <Part title="AI reflections (only if you turn them on)">
        {[
          "AI reflections are off unless you turn them on in Settings → AI Reflections.",
          "When they're on and you open the Weekly screen, this week's check-ins (the day, your mood and what you wrote) are sent to Anthropic, whose Claude AI model writes a short reflection. Your name, email and account details are never sent. Anthropic says it doesn't use data sent this way to train its models.",
          "The latest reflection is saved on Reflecta's server so it isn't written again until your entries change. Turning AI reflections off, clearing your reflections or deleting your account deletes it.",
        ]}
      </Part>

      <Part title="What we don't do">
        {[
          "No ads, no analytics or tracking tools, and no selling your data.",
          "Nothing you write is sent to an AI service unless you turn on AI reflections.",
        ]}
      </Part>

      <Part title="Your controls">
        {[
          "Settings → Export Data downloads everything you've saved as a file.",
          "Settings → Clear All Reflections deletes every reflection and keeps your account.",
          "Settings → Delete Account permanently deletes your account and all of your reflections.",
        ]}
      </Part>

      <Text className="text-[#9A9A9A] text-[15px] leading-6">
        Questions?{" "}
        <Text className="text-[#C9B8E8] font-semibold" accessibilityRole="link" onPress={() => Linking.openURL(SUPPORT_URL)}>
          Ask us on GitHub
        </Text>
        .
      </Text>
    </Screen>
  )
}
