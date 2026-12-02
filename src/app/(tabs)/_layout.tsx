import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { TabBarIcon } from "@/components/TabBarIcon";
import { Colors } from "@/constants/Colors";

function toColorString(color: unknown): string {
  if (typeof color === "string") return color;
  if (typeof color === "number") return `#${color.toString(16).padStart(6, "0")}`;
  return "";
}

export default function TabLayout() {
  const colors = Colors.dark;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          height: Platform.OS === "ios" ? 90 : 64,
          paddingBottom: Platform.OS === "ios" ? 20 : 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="queue"
        options={{
          title: "Queue",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="queue" focused={focused} color={toColorString(color) || colors.tint} />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: "Library",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="library" focused={focused} color={toColorString(color) || colors.tabIconDefault} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="search" focused={focused} color={toColorString(color) || colors.tint} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused, color }) => (
            <TabBarIcon name="profile" focused={focused} color={toColorString(color) || colors.tabIconDefault} />
          ),
        }}
      />
    </Tabs>
  );
}
