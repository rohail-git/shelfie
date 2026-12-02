import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  RefreshControl,
 useColorScheme } from "react-native";
import { QueueItem, QueueSection } from "@/types/core";
import { QueueRow } from "./QueueRow";
import { SectionHeader } from "./SectionHeader";
import { useQueue } from "@/hooks/useData";
import { useInit } from "@/hooks/useInit";
import { Colors } from "@/constants/Colors";

interface SectionData {
  title: string;
  data: QueueItem[];
}

function getSectionTitle(section: QueueSection): string {
  switch (section) {
    case "active":
      return "Active Rotation";
    case "up_next":
      return "Up Next";
    case "collecting_dust":
      return "Collecting Dust";
    case "completed_recently":
      return "Recently Completed";
  }
}

export function QueueScreen() {
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const ready = useInit();
  const { queueState, loading, refresh } = useQueue();

  const renderItem = useCallback(
    ({ item }: { item: QueueItem }) => (
      <QueueRow item={item} colors={colors} onComplete={refresh} />
    ),
    [colors, refresh]
  );

  const renderSectionHeader = useCallback(({ section }: { section: SectionData }) => (
    <SectionHeader title={section.title} colors={colors} />
  ), [colors]);

  const onRefresh = useCallback(() => {
    refresh();
  }, [refresh]);

  if (!ready || loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loading}>
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading your rotation…</Text>
        </View>
      </View>
    );
  }

  const sectionOrder: QueueSection[] = ["active", "up_next", "collecting_dust", "completed_recently"];
  const sections: SectionData[] = sectionOrder
    .map((key) => ({ title: getSectionTitle(key), data: queueState.sections[key] }))
    .filter((s) => s.data.length > 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SectionList<QueueItem, SectionData>
        sections={sections}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        keyExtractor={(item) => item.atomicUnitId}
        ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            colors={[colors.tint]}
            progressBackgroundColor={colors.background}
          />
        }
        contentContainerStyle={styles.content}
        ListHeaderComponent={<ListHeader colors={colors} />}
        ListFooterComponent={<ListFooter />}
      />
    </View>
  );
}

function ListHeader({ colors }: { colors: typeof Colors.dark }) {
  return (
    <View style={styles.header}>
      <Text style={[styles.headerTitle, { color: colors.text }]}>Shelfie</Text>
      <Text style={[styles.headerSubtitle, { color: colors.text, opacity: 0.5 }]}>Your active rotation</Text>
    </View>
  );
}

function ListFooter() {
  return <View style={styles.footer} />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 100 },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  headerTitle: { fontSize: 32, fontWeight: "800", letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 15, marginTop: 2 },
  footer: { height: 40 },
  separator: { height: 1, marginLeft: 72 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { fontSize: 16, opacity: 0.6 },
});
