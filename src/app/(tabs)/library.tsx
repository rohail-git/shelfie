import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { Colors } from "@/constants/Colors";
import { useUserLibrary } from "@/hooks/useData";

export default function LibraryScreen() {
  const colors = Colors.dark;
  const { entries, loading } = useUserLibrary();

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.subtitle, { color: colors.text }]}>Loading your library…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Library</Text>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.border }]}>
            <Text style={[styles.rowText, { color: colors.text }]}>{item.refId}</Text>
            <Text style={[styles.rowText, { color: colors.text, opacity: 0.5 }]}>
              {item.type} · {item.format ?? "—"}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.text, opacity: 0.5 }]}>
            Your library is empty. Add works from Search.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 16 },
  subtitle: { fontSize: 16, marginTop: 8 },
  row: { paddingVertical: 12, borderBottomWidth: 1, paddingHorizontal: 0 },
  rowText: { fontSize: 15 },
  empty: { fontSize: 16, marginTop: 24 },
});
