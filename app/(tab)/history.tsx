import { useCallback, useRef, useState } from "react"
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from "react-native"
import { useFocusEffect, useRouter } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import Animated from "react-native-reanimated"
import { ChevronLeft, Edit2, Trash2 } from "react-native-feather"
import { PressableScale } from "@/components/ui/pressable-scale"
import { useTabBarPadding } from "@/components/ui/screen"
import { EmptyCard, ErrorState, LoadingState } from "@/components/ui/states"
import { moodById } from "@/components/mood-picker"
import { deleteReflection, listReflections, type ReflectionItem } from "@/services/reflection"
import { apiErrorMessage } from "@/lib/errors"
import { confirm } from "@/lib/confirm"
import { setEditing } from "@/lib/reflection-draft"
import { haptics } from "@/lib/haptics"
import { fadeIn } from "@/lib/motion"

/** "Today", "Yesterday", or a short date, plus the time. */
function formatWhen(iso: string, now = new Date()) {
  const d = new Date(iso)
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diffDays = Math.round((day(now) - day(d)) / 86_400_000)
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
  if (diffDays === 0) return `Today · ${time}`
  if (diffDays === 1) return `Yesterday · ${time}`
  const sameYear = d.getFullYear() === now.getFullYear()
  const date = d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: sameYear ? undefined : "numeric" })
  return `${date} · ${time}`
}

export default function HistoryScreen() {
  const router = useRouter()
  const bottomPadding = useTabBarPadding()

  const [items, setItems] = useState<ReflectionItem[]>([])
  const [cursor, setCursor] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const loadingMoreRef = useRef(false)

  const loadFirstPage = useCallback(async () => {
    try {
      setError(null)
      const page = await listReflections()
      setItems(page.items)
      setCursor(page.nextCursor)
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't load your reflections"))
    } finally {
      setLoading(false)
    }
  }, [])

  // Reload when the screen comes back into focus, e.g. after editing an entry
  useFocusEffect(
    useCallback(() => {
      loadFirstPage()
    }, [loadFirstPage])
  )

  const loadMore = async () => {
    if (!cursor || loadingMoreRef.current) return
    loadingMoreRef.current = true
    setLoadingMore(true)
    try {
      const page = await listReflections(cursor)
      setItems((prev) => {
        const seen = new Set(prev.map((r) => r.id))
        return [...prev, ...page.items.filter((r) => !seen.has(r.id))]
      })
      setCursor(page.nextCursor)
    } catch (err) {
      setActionError(apiErrorMessage(err, "Couldn't load more reflections"))
    } finally {
      loadingMoreRef.current = false
      setLoadingMore(false)
    }
  }

  const refresh = async () => {
    setRefreshing(true)
    await loadFirstPage()
    setRefreshing(false)
  }

  const remove = async (item: ReflectionItem) => {
    const ok = await confirm("Delete this reflection?", "This can't be undone.", "Delete", true)
    if (!ok) return
    setActionError(null)
    const before = items
    setItems((prev) => prev.filter((r) => r.id !== item.id)) // optimistic
    try {
      await deleteReflection(item.id)
      haptics.success()
    } catch (err) {
      haptics.error()
      setItems(before)
      setActionError(apiErrorMessage(err, "Couldn't delete that reflection"))
    }
  }

  const edit = (item: ReflectionItem) => {
    setEditing(item)
    router.push({ pathname: "/edit", params: { id: item.id } })
  }

  const header = (
    <View className="flex-row items-center px-6 py-3">
      <PressableScale haptic={false} onPress={() => router.back()} accessibilityLabel="Back" hitSlop={12}>
        <ChevronLeft color="#E5E5E5" />
      </PressableScale>
      <Text className="flex-1 text-center text-[#9A9A9A] text-sm font-semibold tracking-widest mr-6">YOUR REFLECTIONS</Text>
    </View>
  )

  let body
  if (loading) {
    body = <LoadingState label="Loading your reflections…" />
  } else if (error && items.length === 0) {
    body = <ErrorState title="Couldn't load your reflections" message={error} onRetry={loadFirstPage} />
  } else {
    body = (
      <FlatList
        data={items}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: bottomPadding }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#9A9A9A" />}
        ListHeaderComponent={
          actionError ? (
            <Animated.View entering={fadeIn(150)}>
              <View className="bg-[#2A1515] border border-[#5A2A2A] rounded-xl px-4 py-3 mb-4">
                <Text className="text-[#F2A7A7] text-sm">{actionError}</Text>
              </View>
            </Animated.View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyCard emoji="📖" title="No reflections yet" message="Each check-in you save will appear here, newest first." />
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator color="#6D5D8B" style={{ marginVertical: 16 }} /> : undefined}
        renderItem={({ item }) => (
          <ReflectionRow
            item={item}
            open={expanded === item.id}
            onToggle={() => setExpanded((cur) => (cur === item.id ? null : item.id))}
            onEdit={() => edit(item)}
            onDelete={() => remove(item)}
          />
        )}
      />
    )
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#121212]">
      {header}
      {body}
    </SafeAreaView>
  )
}

function ReflectionRow({
  item,
  open,
  onToggle,
  onEdit,
  onDelete,
}: {
  item: ReflectionItem
  open: boolean
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const mood = moodById(item.mood)
  const when = formatWhen(item.createdAt)
  return (
    <View className="mb-3 bg-[#1E1E1E] rounded-2xl border border-[#2A2A2A] overflow-hidden">
      <PressableScale
        haptic="selection"
        scaleTo={0.98}
        onPress={onToggle}
        accessibilityLabel={`${mood?.label ?? "Reflection"}, ${when}. ${open ? "Hide actions" : "Show actions"}`}
        accessibilityState={{ expanded: open }}
        className="px-5 pt-4 pb-4"
      >
        <View className="flex-row items-center mb-2">
          <Text className="text-2xl mr-3">{mood?.emoji ?? "•"}</Text>
          <View className="flex-1">
            <Text className="text-[#E5E5E5] font-semibold">{mood?.label ?? "Reflection"}</Text>
            <Text className="text-[#666666] text-xs mt-0.5">{when}</Text>
          </View>
        </View>
        <Text className="text-[#BDBDBD] text-base leading-6" numberOfLines={open ? undefined : 3}>
          {item.note}
        </Text>
      </PressableScale>
      {open && (
        <Animated.View entering={fadeIn(150)}>
          <View className="flex-row gap-3 mx-5 mb-4 pt-4 border-t border-[#2A2A2A]">
            <PressableScale
              onPress={onEdit}
              accessibilityLabel="Edit reflection"
              containerStyle={{ flex: 1 }}
              className="flex-row items-center justify-center gap-2 bg-[#2A2633] rounded-xl py-3"
            >
              <Edit2 color="#C9B8E8" width={16} />
              <Text className="text-[#C9B8E8] font-semibold">Edit</Text>
            </PressableScale>
            <PressableScale
              onPress={onDelete}
              accessibilityLabel="Delete reflection"
              containerStyle={{ flex: 1 }}
              className="flex-row items-center justify-center gap-2 bg-[#2A1818] rounded-xl py-3"
            >
              <Trash2 color="#EF4444" width={16} />
              <Text className="text-[#EF4444] font-semibold">Delete</Text>
            </PressableScale>
          </View>
        </Animated.View>
      )}
    </View>
  )
}
