import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface SectionHeaderProps {
  title: string;
  colors: { text: string };
}

export function SectionHeader({ title, colors }: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 12, paddingHorizontal: 4 },
  title: { fontSize: 13, fontWeight: "700", letterSpacing: 0.5, textTransform: "uppercase" },
});
