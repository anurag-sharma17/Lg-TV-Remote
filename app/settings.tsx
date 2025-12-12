// Settings Screen
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BorderRadius,
  Colors,
  FontSize,
  Spacing,
} from "../src/constants/theme";
import { useTV } from "../src/context/TVContext";
import { storageService } from "../src/services/StorageService";

export default function SettingsScreen() {
  const {
    settings,
    updateSettings,
    disconnect,
    tvConfig,
    savedTVs,
    removeSavedTV,
  } = useTV();
  const colors = Colors.dark;

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will remove all saved TVs and settings. You will need to reconnect to your TV.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            await storageService.clearAll();
            disconnect();
            router.replace("/connect");
          },
        },
      ]
    );
  };

  const handleDisconnect = () => {
    disconnect();
    router.replace("/connect");
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Connection Status */}
        {tvConfig && (
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Connected TV
            </Text>
            <View style={styles.tvInfo}>
              <Ionicons name="tv" size={32} color={colors.primary} />
              <View style={styles.tvDetails}>
                <Text style={[styles.tvName, { color: colors.text }]}>
                  {tvConfig.name}
                </Text>
                <Text style={[styles.tvIp, { color: colors.textMuted }]}>
                  {tvConfig.ip}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={handleDisconnect}
              style={[
                styles.disconnectButton,
                { backgroundColor: colors.error + "20" },
              ]}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.error} />
              <Text style={[styles.disconnectText, { color: colors.error }]}>
                Disconnect
              </Text>
            </Pressable>
          </View>
        )}

        {/* Haptic Feedback */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Feedback
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons
                name="phone-portrait-outline"
                size={24}
                color={colors.primary}
              />
              <View>
                <Text style={[styles.settingLabel, { color: colors.text }]}>
                  Haptic Feedback
                </Text>
                <Text
                  style={[
                    styles.settingDescription,
                    { color: colors.textMuted },
                  ]}
                >
                  Vibrate when pressing buttons
                </Text>
              </View>
            </View>
            <Switch
              value={settings.hapticFeedback}
              onValueChange={(value) =>
                updateSettings({ hapticFeedback: value })
              }
              trackColor={{
                false: colors.surfaceHighlight,
                true: colors.primary + "50",
              }}
              thumbColor={
                settings.hapticFeedback ? colors.primary : colors.textMuted
              }
            />
          </View>
        </View>

        {/* Trackpad Settings */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Trackpad
          </Text>

          <View style={styles.sliderSetting}>
            <View style={styles.sliderHeader}>
              <Text style={[styles.settingLabel, { color: colors.text }]}>
                Pointer Sensitivity
              </Text>
              <Text style={[styles.sliderValue, { color: colors.primary }]}>
                {settings.trackpadSensitivity.toFixed(1)}x
              </Text>
            </View>
            <View style={styles.sliderContainer}>
              <Text style={[styles.sliderLabel, { color: colors.textMuted }]}>
                Slow
              </Text>
              <View style={styles.sliderWrapper}>
                {/* Note: @react-native-community/slider needs to be installed */}
                {/* Using a simple pressable as fallback */}
                <View
                  style={[
                    styles.sliderTrack,
                    { backgroundColor: colors.surfaceHighlight },
                  ]}
                >
                  <View
                    style={[
                      styles.sliderFill,
                      {
                        backgroundColor: colors.primary,
                        width: `${
                          ((settings.trackpadSensitivity - 0.5) / 2.5) * 100
                        }%`,
                      },
                    ]}
                  />
                </View>
                <View style={styles.sliderButtons}>
                  <Pressable
                    onPress={() =>
                      updateSettings({
                        trackpadSensitivity: Math.max(
                          0.5,
                          settings.trackpadSensitivity - 0.1
                        ),
                      })
                    }
                    style={[
                      styles.sliderButton,
                      { backgroundColor: colors.surfaceHighlight },
                    ]}
                  >
                    <Ionicons name="remove" size={16} color={colors.text} />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      updateSettings({
                        trackpadSensitivity: Math.min(
                          3.0,
                          settings.trackpadSensitivity + 0.1
                        ),
                      })
                    }
                    style={[
                      styles.sliderButton,
                      { backgroundColor: colors.surfaceHighlight },
                    ]}
                  >
                    <Ionicons name="add" size={16} color={colors.text} />
                  </Pressable>
                </View>
              </View>
              <Text style={[styles.sliderLabel, { color: colors.textMuted }]}>
                Fast
              </Text>
            </View>
          </View>
        </View>

        {/* Auto Connect */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Connection
          </Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="flash-outline" size={24} color={colors.primary} />
              <View>
                <Text style={[styles.settingLabel, { color: colors.text }]}>
                  Auto Connect
                </Text>
                <Text
                  style={[
                    styles.settingDescription,
                    { color: colors.textMuted },
                  ]}
                >
                  Automatically connect to last TV on app launch
                </Text>
              </View>
            </View>
            <Switch
              value={settings.autoConnect}
              onValueChange={(value) => updateSettings({ autoConnect: value })}
              trackColor={{
                false: colors.surfaceHighlight,
                true: colors.primary + "50",
              }}
              thumbColor={
                settings.autoConnect ? colors.primary : colors.textMuted
              }
            />
          </View>
        </View>

        {/* Saved TVs */}
        {savedTVs.length > 0 && (
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Saved TVs
            </Text>
            {savedTVs.map((tv) => (
              <View key={tv.ip} style={styles.savedTvRow}>
                <View style={styles.savedTvInfo}>
                  <Ionicons
                    name="tv-outline"
                    size={20}
                    color={colors.textSecondary}
                  />
                  <View>
                    <Text style={[styles.savedTvName, { color: colors.text }]}>
                      {tv.name}
                    </Text>
                    <Text
                      style={[styles.savedTvIp, { color: colors.textMuted }]}
                    >
                      {tv.ip}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => {
                    Alert.alert("Remove TV", `Remove ${tv.name}?`, [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Remove",
                        style: "destructive",
                        onPress: () => removeSavedTV(tv.ip),
                      },
                    ]);
                  }}
                >
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color={colors.error}
                  />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {/* Danger Zone */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.error }]}>
            Danger Zone
          </Text>
          <Pressable
            onPress={handleClearData}
            style={[styles.dangerButton, { borderColor: colors.error }]}
          >
            <Ionicons name="trash-outline" size={20} color={colors.error} />
            <Text style={[styles.dangerButtonText, { color: colors.error }]}>
              Clear All Data
            </Text>
          </Pressable>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appInfoText, { color: colors.textMuted }]}>
            LG TV Remote v1.0.0
          </Text>
          <Text style={[styles.appInfoText, { color: colors.textMuted }]}>
            Made with ❤️ for LG WebOS TVs
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    padding: Spacing.sm,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: "700",
  },
  section: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  tvInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  tvDetails: {
    flex: 1,
  },
  tvName: {
    fontSize: FontSize.lg,
    fontWeight: "500",
  },
  tvIp: {
    fontSize: FontSize.sm,
  },
  disconnectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  disconnectText: {
    fontWeight: "600",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  settingLabel: {
    fontSize: FontSize.md,
    fontWeight: "500",
  },
  settingDescription: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  sliderSetting: {
    gap: Spacing.sm,
  },
  sliderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sliderValue: {
    fontSize: FontSize.md,
    fontWeight: "600",
  },
  sliderContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  sliderLabel: {
    fontSize: FontSize.xs,
    width: 32,
  },
  sliderWrapper: {
    flex: 1,
    gap: Spacing.sm,
  },
  sliderTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  sliderFill: {
    height: "100%",
    borderRadius: 3,
  },
  sliderButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sliderButton: {
    padding: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  savedTvRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  savedTvInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  savedTvName: {
    fontSize: FontSize.sm,
    fontWeight: "500",
  },
  savedTvIp: {
    fontSize: FontSize.xs,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  dangerButtonText: {
    fontWeight: "600",
  },
  appInfo: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
    gap: Spacing.xs,
  },
  appInfoText: {
    fontSize: FontSize.xs,
  },
});
