import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface TabBarIconProps {
  name: "queue" | "library" | "search" | "profile";
  focused: boolean;
  color: string;
  size?: number;
}

const iconMap = {
  queue: "list-outline",
  library: "book-outline",
  search: "search-outline",
  profile: "person-outline",
} as const;

const filledMap = {
  queue: "list",
  library: "book",
  search: "search",
  profile: "person",
} as const;

export function TabBarIcon({
  name,
  focused,
  color,
  size = 26,
}: TabBarIconProps) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Ionicons
        name={focused ? filledMap[name] : iconMap[name]}
        size={size}
        color={color}
      />
    </View>
  );
}
