import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Platform,
} from "react-native";
import { MediaWork } from "@/types/core";
import { Colors } from "@/constants/Colors";
import * as DataService from "@/services/data";

export default function SearchScreen() {
  const colors = Colors.dark;
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MediaWork[]>([]);

  const onSearch = useCallback(async (text: string) => {
    setQuery(text);
    if (text.trim().length === 0) {
      setResults([]);
      return;
    }
    const works = await DataService.searchMediaWorks(text);
    setResults(works);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Search</Text>
      <TextInput
        style={[styles.input, { color: colors.text, backgroundColor: colors.card }]}
        placeholder="Search works…"
        placeholderTextColor="rgba(236,237,238,0.4)"
        value={query}
        onChangeText={onSearch}
        autoCapitalize="words"
        returnKeyType="search"
      />
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.border }]}>
            <Text style={[styles.rowText, { color: colors.text }]}>{item.title}</Text>
            {item.subtitle && (
              <Text style={[styles.rowText, { color: colors.text, opacity: 0.5 }]}>
                {item.subtitle}
              </Text>
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.text, opacity: 0.5 }]}>
            No results. Try another title.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 16 },
  input: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    ...(Platform.OS === "android" ? { paddingVertical: 10 } : {}),
  },
  row: { paddingVertical: 12, borderBottomWidth: 1 },
  rowText: { fontSize: 15 },
  empty: { fontSize: 16, marginTop: 24 },
});
