// Main Remote Control Screen
import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ColorButtons,
  ConnectionStatus,
  DPad,
  MediaControls,
  Numpad,
  QuickApps,
  RemoteButton,
  Trackpad,
  VolumeControl,
} from "../src/components";
import {
  BorderRadius,
  Colors,
  FontSize,
  Spacing,
} from "../src/constants/theme";
import { useTV } from "../src/context/TVContext";
import { useRemoteControl } from "../src/hooks";

type TabType = "remote" | "trackpad" | "numpad";

export default function RemoteScreen() {
  const { connectionState } = useTV();
  const { sendButton, powerOff } = useRemoteControl();
  const { width } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState<TabType>("remote");
  const colors = Colors.dark;

  // Redirect to connect screen if not connected - use Redirect component instead of router.replace
  if (
    connectionState.status === "disconnected" ||
    connectionState.status === "error"
  ) {
    return <Redirect href="/connect" />;
  }

  // Show loading while connecting
  if (
    connectionState.status === "connecting" ||
    connectionState.status === "pairing"
  ) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          styles.centered,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          {connectionState.status === "pairing"
            ? "Check your TV for pairing prompt..."
            : "Connecting..."}
        </Text>
      </SafeAreaView>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case "trackpad":
        return (
          <View style={styles.tabContent}>
            <Trackpad width={width - 64} height={240} />
            <Text style={[styles.trackpadHint, { color: colors.textMuted }]}>
              Swipe to move pointer • Tap to click • Double-tap for double-click
            </Text>
          </View>
        );
      case "numpad":
        return (
          <View style={styles.tabContent}>
            <Numpad />
          </View>
        );
      default:
        return (
          <View style={styles.tabContent}>
            <DPad />
          </View>
        );
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <ConnectionStatus onPress={() => router.push("/connect")} />
          <Pressable
            onPress={() => router.push("/settings")}
            style={[styles.settingsButton, { backgroundColor: colors.surface }]}
          >
            <Ionicons name="settings-outline" size={22} color={colors.text} />
          </Pressable>
        </View>

        {/* Top Row - Power, Home, Back, Menu */}
        <View style={styles.topRow}>
          <RemoteButton
            icon="power"
            size="medium"
            variant="danger"
            onPress={powerOff}
          />
          <RemoteButton
            icon="home"
            size="medium"
            onPress={() => sendButton("HOME")}
          />
          <RemoteButton
            icon="arrow-back"
            size="medium"
            onPress={() => sendButton("BACK")}
          />
          <RemoteButton
            icon="menu"
            size="medium"
            onPress={() => sendButton("MENU")}
          />
          <RemoteButton
            icon="exit-outline"
            size="medium"
            onPress={() => sendButton("EXIT")}
          />
        </View>

        {/* Tab Selector */}
        <View style={[styles.tabSelector, { backgroundColor: colors.surface }]}>
          <Pressable
            onPress={() => setActiveTab("remote")}
            style={[
              styles.tab,
              activeTab === "remote" && { backgroundColor: colors.primary },
            ]}
          >
            <Ionicons
              name="navigate"
              size={18}
              color={activeTab === "remote" ? "#fff" : colors.textSecondary}
            />
            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === "remote" ? "#fff" : colors.textSecondary,
                },
              ]}
            >
              D-Pad
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab("trackpad")}
            style={[
              styles.tab,
              activeTab === "trackpad" && { backgroundColor: colors.primary },
            ]}
          >
            <Ionicons
              name="hand-left"
              size={18}
              color={activeTab === "trackpad" ? "#fff" : colors.textSecondary}
            />
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === "trackpad" ? "#fff" : colors.textSecondary,
                },
              ]}
            >
              Trackpad
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab("numpad")}
            style={[
              styles.tab,
              activeTab === "numpad" && { backgroundColor: colors.primary },
            ]}
          >
            <Ionicons
              name="keypad"
              size={18}
              color={activeTab === "numpad" ? "#fff" : colors.textSecondary}
            />
            <Text
              style={[
                styles.tabText,
                {
                  color: activeTab === "numpad" ? "#fff" : colors.textSecondary,
                },
              ]}
            >
              Numpad
            </Text>
          </Pressable>
        </View>

        {/* Active Tab Content */}
        {renderTab()}

        {/* Volume and Channel Controls */}
        <VolumeControl />

        {/* Media Controls */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Media Controls
          </Text>
          <MediaControls />
        </View>

        {/* Color Buttons */}
        <View style={styles.section}>
          <ColorButtons />
        </View>

        {/* Quick Launch Apps */}
        <QuickApps />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    gap: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  settingsButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  tabSelector: {
    flexDirection: "row",
    borderRadius: BorderRadius.md,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    gap: Spacing.xs,
  },
  tabText: {
    fontSize: FontSize.sm,
    fontWeight: "500",
  },
  tabContent: {
    alignItems: "center",
    paddingVertical: Spacing.md,
    minHeight: 200,
    justifyContent: "center",
  },
  trackpadHint: {
    fontSize: FontSize.xs,
    textAlign: "center",
    marginTop: Spacing.md,
  },
  section: {
    gap: Spacing.sm,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: FontSize.xs,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  extraButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.lg,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: Spacing.lg,
    fontSize: FontSize.md,
  },
});
