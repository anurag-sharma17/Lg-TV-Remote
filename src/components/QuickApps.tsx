// Quick App Launcher Component
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { APP_IDS } from "../constants/lgtvCommands";
import {
  BorderRadius,
  Colors,
  FontSize,
  Shadows,
  Spacing,
} from "../constants/theme";
import { useRemoteControl } from "../hooks";

interface QuickApp {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const QUICK_APPS: QuickApp[] = [
  {
    id: APP_IDS.NETFLIX,
    name: "Netflix",
    icon: "play-circle",
    color: "#E50914",
  },
  {
    id: APP_IDS.YOUTUBE,
    name: "YouTube",
    icon: "logo-youtube",
    color: "#FF0000",
  },
  { id: APP_IDS.AMAZON_PRIME, name: "Prime", icon: "play", color: "#00A8E1" },
  { id: APP_IDS.BROWSER, name: "Browser", icon: "globe", color: "#4285F4" },
];

export function QuickApps() {
  const { launchApp } = useRemoteControl();
  const colors = Colors.dark;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.textSecondary }]}>
        Quick Launch
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {QUICK_APPS.map((app) => (
          <Pressable
            key={app.id}
            onPress={() => launchApp(app.id)}
            style={({ pressed }) => [
              styles.appButton,
              {
                backgroundColor: pressed
                  ? colors.surfaceHighlight
                  : colors.surfaceElevated,
              },
              Shadows.sm,
            ]}
          >
            <View
              style={[styles.iconContainer, { backgroundColor: app.color }]}
            >
              <Ionicons name={app.icon} size={20} color="#fff" />
            </View>
            <Text style={[styles.appName, { color: colors.text }]}>
              {app.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    paddingHorizontal: Spacing.md,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  appButton: {
    alignItems: "center",
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    width: 72,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  appName: {
    fontSize: FontSize.xs,
    fontWeight: "500",
    textAlign: "center",
  },
});

export default QuickApps;
