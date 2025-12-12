// Remote Button Component
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";
import { BorderRadius, Colors, Shadows } from "../constants/theme";

interface RemoteButtonProps {
  onPress: () => void;
  onLongPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  label?: string;
  size?: "small" | "medium" | "large" | "xlarge";
  variant?:
    | "default"
    | "primary"
    | "danger"
    | "success"
    | "warning"
    | "colored";
  color?: string;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function RemoteButton({
  onPress,
  onLongPress,
  icon,
  label,
  size = "medium",
  variant = "default",
  color,
  disabled = false,
  style,
  textStyle,
}: RemoteButtonProps) {
  const colors = Colors.dark;

  const sizeStyles = {
    small: { width: 44, height: 44, iconSize: 18, fontSize: 10 },
    medium: { width: 56, height: 56, iconSize: 24, fontSize: 12 },
    large: { width: 72, height: 72, iconSize: 32, fontSize: 14 },
    xlarge: { width: 90, height: 90, iconSize: 40, fontSize: 16 },
  };

  const variantStyles = {
    default: { bg: colors.surfaceElevated, text: colors.text },
    primary: { bg: colors.primary, text: colors.text },
    danger: { bg: colors.error, text: colors.text },
    success: { bg: colors.success, text: colors.text },
    warning: { bg: colors.warning, text: colors.text },
    colored: { bg: color || colors.surfaceElevated, text: colors.text },
  };

  const { width, height, iconSize, fontSize } = sizeStyles[size];
  const { bg, text } = variantStyles[variant];

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          width,
          height,
          backgroundColor: pressed ? colors.surfaceHighlight : bg,
          opacity: disabled ? 0.5 : 1,
        },
        Shadows.sm,
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={iconSize} color={text} />}
      {label && !icon && (
        <Text style={[styles.label, { color: text, fontSize }, textStyle]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.md,
  },
  label: {
    fontWeight: "600",
    textAlign: "center",
  },
});

export default RemoteButton;
