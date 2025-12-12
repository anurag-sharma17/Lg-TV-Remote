// Connection Screen - TV setup and pairing
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BorderRadius,
  Colors,
  FontSize,
  Shadows,
  Spacing,
} from "../src/constants/theme";
import { useTV } from "../src/context/TVContext";
import type { TVConfig } from "../src/types";

export default function ConnectScreen() {
  const {
    connectionState,
    savedTVs,
    connect,
    disconnect,
    removeSavedTV,
    refreshSavedTVs,
  } = useTV();
  const [ipAddress, setIpAddress] = useState("");
  const [tvName, setTvName] = useState("My LG TV");
  const [showManualEntry, setShowManualEntry] = useState(false);
  const colors = Colors.dark;

  useEffect(() => {
    refreshSavedTVs();
  }, []);

  useEffect(() => {
    if (connectionState.status === "connected") {
      router.replace("/");
    }
  }, [connectionState.status]);

  const handleConnect = async () => {
    if (!ipAddress.trim()) {
      Alert.alert("Error", "Please enter the TV IP address");
      return;
    }

    const config: TVConfig = {
      ip: ipAddress.trim(),
      name: tvName.trim() || "My LG TV",
      // Don't include client key for fresh pairing
    };

    connect(config);
  };

  const handleConnectSaved = (tv: TVConfig) => {
    connect(tv);
  };

  const handleRemoveSaved = (ip: string) => {
    Alert.alert("Remove TV", "Are you sure you want to remove this TV?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => removeSavedTV(ip),
      },
    ]);
  };

  const renderConnectionStatus = () => {
    switch (connectionState.status) {
      case "connecting":
        return (
          <View
            style={[
              styles.statusCard,
              { backgroundColor: colors.warning + "20" },
            ]}
          >
            <ActivityIndicator color={colors.warning} />
            <Text style={[styles.statusText, { color: colors.warning }]}>
              Connecting to TV...
            </Text>
          </View>
        );
      case "pairing":
        return (
          <View
            style={[
              styles.statusCard,
              { backgroundColor: colors.primary + "20" },
            ]}
          >
            <Ionicons name="tv" size={32} color={colors.primary} />
            <Text style={[styles.statusTitle, { color: colors.primary }]}>
              Accept on TV
            </Text>
            <Text style={[styles.statusText, { color: colors.textSecondary }]}>
              Look at your TV screen and accept the connection request
            </Text>
          </View>
        );
      case "error":
        return (
          <View
            style={[
              styles.statusCard,
              { backgroundColor: colors.error + "20" },
            ]}
          >
            <Ionicons name="alert-circle" size={32} color={colors.error} />
            <Text style={[styles.statusText, { color: colors.error }]}>
              {connectionState.error}
            </Text>
            <Pressable
              onPress={disconnect}
              style={[styles.retryButton, { backgroundColor: colors.error }]}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        );
      default:
        return null;
    }
  };

  const isConnecting =
    connectionState.status === "connecting" ||
    connectionState.status === "pairing";

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="tv-outline" size={64} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>
              LG TV Remote
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Connect to your LG Smart TV on the same WiFi network
            </Text>
          </View>

          {/* Connection Status */}
          {renderConnectionStatus()}

          {/* Saved TVs */}
          {savedTVs.length > 0 && !isConnecting && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Saved TVs
              </Text>
              {savedTVs.map((tv) => (
                <Pressable
                  key={tv.ip}
                  onPress={() => handleConnectSaved(tv)}
                  onLongPress={() => handleRemoveSaved(tv.ip)}
                  style={({ pressed }) => [
                    styles.savedTvItem,
                    {
                      backgroundColor: pressed
                        ? colors.surfaceHighlight
                        : colors.surface,
                    },
                    Shadows.sm,
                  ]}
                >
                  <View style={styles.savedTvInfo}>
                    <Ionicons name="tv" size={24} color={colors.primary} />
                    <View>
                      <Text
                        style={[styles.savedTvName, { color: colors.text }]}
                      >
                        {tv.name}
                      </Text>
                      <Text
                        style={[styles.savedTvIp, { color: colors.textMuted }]}
                      >
                        {tv.ip}
                      </Text>
                    </View>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              ))}
            </View>
          )}

          {/* Manual Entry */}
          {!isConnecting && (
            <View style={styles.section}>
              <Pressable
                onPress={() => setShowManualEntry(!showManualEntry)}
                style={styles.manualEntryToggle}
              >
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {savedTVs.length > 0 ? "Add New TV" : "Connect to TV"}
                </Text>
                <Ionicons
                  name={showManualEntry ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>

              {(showManualEntry || savedTVs.length === 0) && (
                <View style={styles.form}>
                  <View style={styles.inputGroup}>
                    <Text
                      style={[styles.label, { color: colors.textSecondary }]}
                    >
                      TV IP Address
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderColor: colors.border,
                        },
                      ]}
                      placeholder="192.168.1.2"
                      placeholderTextColor={colors.textMuted}
                      value={ipAddress}
                      onChangeText={setIpAddress}
                      keyboardType="default"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <Text style={[styles.hint, { color: colors.textMuted }]}>
                      Find this in your TV's Network Settings
                    </Text>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text
                      style={[styles.label, { color: colors.textSecondary }]}
                    >
                      TV Name (optional)
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderColor: colors.border,
                        },
                      ]}
                      placeholder="My LG TV"
                      placeholderTextColor={colors.textMuted}
                      value={tvName}
                      onChangeText={setTvName}
                    />
                  </View>

                  <Pressable
                    onPress={handleConnect}
                    style={({ pressed }) => [
                      styles.connectButton,
                      {
                        backgroundColor: pressed
                          ? colors.primaryDark
                          : colors.primary,
                      },
                    ]}
                  >
                    <Ionicons name="wifi" size={20} color="#fff" />
                    <Text style={styles.connectButtonText}>Connect</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}

          {/* Important: Enable LG Connect Apps */}
          <View
            style={[
              styles.instructions,
              {
                backgroundColor: colors.primary + "15",
                borderColor: colors.primary,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[styles.instructionsTitle, { color: colors.primary }]}>
              ⚠️ IMPORTANT: Enable TV Settings First!
            </Text>
            <View style={styles.step}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>
                1
              </Text>
              <Text style={[styles.stepText, { color: colors.text }]}>
                On your TV: Settings → General → External Device Manager
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>
                2
              </Text>
              <Text style={[styles.stepText, { color: colors.text }]}>
                Enable "LG Connect Apps" or "TV On With Mobile"
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>
                3
              </Text>
              <Text style={[styles.stepText, { color: colors.text }]}>
                Some TVs: Settings → Network → LG Connect Apps → Turn ON
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>
                4
              </Text>
              <Text style={[styles.stepText, { color: colors.text }]}>
                Make sure TV is fully ON (not in standby/screensaver)
              </Text>
            </View>
          </View>

          {/* Instructions - Find IP */}
          <View
            style={[styles.instructions, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.instructionsTitle, { color: colors.text }]}>
              How to find your TV's IP address:
            </Text>
            <View style={styles.step}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>
                1
              </Text>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                On your TV: Settings → Network → Wired/WiFi Connection
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>
                2
              </Text>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                Look for "IP Address" (e.g., 192.168.1.xxx)
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepNumber, { color: colors.primary }]}>
                3
              </Text>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                LAN cable + WiFi works if on same router!
              </Text>
            </View>
          </View>

          {/* Troubleshooting */}
          <View
            style={[styles.instructions, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.instructionsTitle, { color: colors.text }]}>
              🔧 Still not working?
            </Text>
            <View style={styles.step}>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                • Restart your TV completely (power off/on)
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                • Check if TV firmware is up to date
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                • Try disabling any VPN on your phone
              </Text>
            </View>
            <View style={styles.step}>
              <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                • Make sure no firewall is blocking port 3000
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  header: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: FontSize.md,
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
  statusCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    gap: Spacing.md,
  },
  statusTitle: {
    fontSize: FontSize.xl,
    fontWeight: "600",
  },
  statusText: {
    fontSize: FontSize.md,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  section: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: "600",
  },
  manualEntryToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  savedTvItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  savedTvInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  savedTvName: {
    fontSize: FontSize.md,
    fontWeight: "500",
  },
  savedTvIp: {
    fontSize: FontSize.sm,
  },
  form: {
    gap: Spacing.md,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: "500",
  },
  input: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    fontSize: FontSize.md,
  },
  hint: {
    fontSize: FontSize.xs,
  },
  connectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  connectButtonText: {
    color: "#fff",
    fontSize: FontSize.lg,
    fontWeight: "600",
  },
  instructions: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  instructionsTitle: {
    fontSize: FontSize.md,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  step: {
    flexDirection: "row",
    gap: Spacing.md,
    alignItems: "flex-start",
  },
  stepNumber: {
    fontSize: FontSize.md,
    fontWeight: "700",
    width: 20,
  },
  stepText: {
    flex: 1,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});
