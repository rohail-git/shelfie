import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { QueueItem, MediumType } from "@/types/core";
import { Colors } from "@/constants/Colors";
import { useCompleteUnit } from "@/hooks/useData";

interface QueueRowProps {
  item: QueueItem;
  colors: typeof Colors.dark;
  onComplete?: () => void;
}

const MEDIUM_ICONS: Record<MediumType, string> = {
  movie: "film-outline",
  tv: "tv-outline",
  anime: "tv-outline",
  novel: "book-outline",
  comic: "book-outline",
  manga: "book-outline",
  game: "game-controller-outline",
};

const MEDIUM_FILLED: Record<MediumType, string> = {
  movie: "film",
  tv: "tv",
  anime: "tv",
  novel: "book",
  comic: "book",
  manga: "book",
  game: "game-controller",
};

const MEDIUM_GROUP_COLORS: Record<MediumType, string> = {
  movie: "#3b82f6",
  tv: "#3b82f6",
  anime: "#3b82f6",
  novel: "#f59e0b",
  comic: "#f59e0b",
  manga: "#f59e0b",
  game: "#8b5cf6",
};

export function QueueRow({ item, colors, onComplete }: QueueRowProps) {
  const mediumColor = MEDIUM_GROUP_COLORS[item.medium];
  const isCompleted = item.status === "completed";
  const { complete } = useCompleteUnit();

  const [checkAnim] = React.useState(() => new Animated.Value(0));

  const handleCheckPress = useCallback(() => {
    Animated.timing(checkAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      Animated.timing(checkAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
    complete(item.atomicUnitId);
    onComplete?.();
  }, [checkAnim, complete, item.atomicUnitId, onComplete]);

  const checkScale = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  const checkOpacity = checkAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 1],
  });

  const containerProgressWidth = `${Math.min(item.containerProgress ?? 0, 1) * 100}%`;

  const iconName = (isCompleted ? MEDIUM_FILLED[item.medium] : MEDIUM_ICONS[item.medium]) as any;
  const checkIconName = (isCompleted ? "checkmark-circle" : "circle-outline") as any;
  const checkColorValue = isCompleted ? colors.completed : mediumColor;

  return (
    <View style={[styles.row, { borderColor: colors.border }]}>
      <View style={styles.leftSection}>
        <View style={styles.coverWrapper}>
          <Image
            source={{ uri: item.workCoverUrl }}
            style={styles.cover}
            resizeMode="cover"
          />
          {isCompleted && (
            <View style={styles.completedOverlay}>
              <Ionicons name="checkmark-circle" size={28} color={colors.completed} />
            </View>
          )}
        </View>
        <View style={styles.mediumBadge}>
          <Ionicons name={iconName} size={14} color={mediumColor} />
        </View>
      </View>

      <View style={styles.centerSection}>
        <View style={styles.titleRow}>
          <Text style={[styles.workTitle, { color: colors.text }]} numberOfLines={1}>
            {item.workTitle}
          </Text>
        </View>
        {item.containerTitle && (
          <Text style={[styles.containerTitle, { color: colors.text, opacity: 0.5 }]} numberOfLines={1}>
            {item.containerTitle}
          </Text>
        )}
        <View style={styles.unitRow}>
          <Text style={[styles.unitTitle, { color: colors.text }]}>{item.unitTitle}</Text>
          {item.unitSubtitle && (
            <Text style={[styles.unitSubtitle, { color: colors.text, opacity: 0.4 }]} numberOfLines={1}>
              {item.unitSubtitle}
            </Text>
          )}
        </View>
        <View style={styles.progressRow}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: mediumColor, width: containerProgressWidth },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: colors.text, opacity: 0.4 }]}>
            {item.unitOrdinal}/{item.totalInContainer}
          </Text>
        </View>
        {item.completesContainer && (
          <View style={styles.nudge}>
            <Ionicons name="sparkles" size={12} color={colors.completed} />
            <Text style={[styles.nudgeText, { color: colors.completed }]}>
              Completes {item.containerTitle?.split(":")[0] ?? "this collection"}
            </Text>
          </View>
        )}
      </View>

      <Pressable onPress={handleCheckPress} style={styles.checkButton}>
        <Animated.View
          style={{
            transform: [{ scale: checkScale }],
            opacity: checkOpacity,
          }}
        >
          <Ionicons name={checkIconName} size={28} color={checkColorValue} />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: "#161b22",
    gap: 12,
  },
  leftSection: { width: 56, alignItems: "center" },
  coverWrapper: { position: "relative", width: 48, height: 72, borderRadius: 8, overflow: "hidden" },
  cover: { width: 48, height: 72, borderRadius: 8 },
  completedOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  mediumBadge: {
    marginTop: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  centerSection: { flex: 1, minWidth: 0, justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  workTitle: { fontSize: 15, fontWeight: "600" },
  containerTitle: { fontSize: 12, marginTop: 1 },
  unitRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  unitTitle: { fontSize: 13, fontWeight: "500" },
  unitSubtitle: { fontSize: 12 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  progressText: { fontSize: 11, fontVariant: ["tabular-nums"], minWidth: 40, textAlign: "right" },
  nudge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: "rgba(34,197,94,0.15)",
  },
  nudgeText: { fontSize: 11, fontWeight: "500" },
  checkButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#30363d",
    backgroundColor: "#161b22",
    alignItems: "center",
    justifyContent: "center",
  },
});
