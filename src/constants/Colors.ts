export const Colors = {
  light: {
    text: "#11181C",
    background: "#fff",
    tint: "#0a7ea4",
    tabIconDefault: "#687076",
    tabIconSelected: "#0a7ea4",
    card: "#f8f9fa",
    border: "#e1e4e8",
    // Medium group colors
    watch: "#3b82f6",   // soft blue
    read: "#f59e0b",    // soft amber
    play: "#8b5cf6",    // soft purple
    // Status colors
    completed: "#22c55e",
    inProgress: "#3b82f6",
    unstarted: "#6b7280",
    dropped: "#ef4444",
    onHold: "#f59e0b",
  },
  dark: {
    text: "#ECEDEE",
    background: "#0f1419",
    tint: "#4fc3f7",
    tabIconDefault: "#8b949e",
    tabIconSelected: "#4fc3f7",
    card: "#161b22",
    border: "#30363d",
    watch: "#60a5fa",
    read: "#fbbf24",
    play: "#a78bfa",
    completed: "#4ade80",
    inProgress: "#60a5fa",
    unstarted: "#8b949e",
    dropped: "#f87171",
    onHold: "#fbbf24",
  },
};

export type ColorScheme = "light" | "dark";
