// Connection Status Bar Component
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { BorderRadius, Colors, FontSize, Spacing } from "../constants/theme";
import { useTV } from "../context/TVContext";

interface ConnectionStatusProps {
  onPress?: () => void;
}

export function ConnectionStatus({ onPress }: ConnectionStatusProps) {
  const { connectionState, tvConfig } = useTV();
  const colors = Colors.dark;

  const getStatusInfo = () => {
    switch (connectionState.status) {
      case "connected":
        return {
          icon: "wifi" as const,
          color: colors.success,
          text: tvConfig?.name || tvConfig?.ip || "Connected",
        };
      case "connecting":
        return {
          icon: "sync" as const,
          color: colors.warning,
          text: "Connecting...",
        };
      case "pairing":
        return {
          icon: "key" as const,
          color: colors.warning,
          text: "Check TV for pairing prompt",
        };
      case "error":
        return {
          icon: "alert-circle" as const,
          color: colors.error,
          text: connectionState.error || "Connection error",
        };
      default:
        return {
          icon: "wifi-outline" as const,
          color: colors.textMuted,
          text: "Not connected",
        };
    }
  };

  const { icon, color, text } = getStatusInfo();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: pressed ? colors.surfaceHighlight : colors.surface,
          borderColor: color,
        },
      ]}
    >
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[styles.text, { color }]} numberOfLines={1}>
        {text}
      </Text>
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  text: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: "500",
  },
});

export default ConnectionStatus;
