// Volume Control Component
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors, FontSize, Spacing } from "../constants/theme";
import { useTV } from "../context/TVContext";
import { useRemoteControl } from "../hooks";
import { RemoteButton } from "./RemoteButton";

export function VolumeControl() {
  const { volumeUp, volumeDown, toggleMute, channelUp, channelDown } =
    useRemoteControl();
  const { volume } = useTV();
  const colors = Colors.dark;

  return (
    <View style={styles.container}>
      {/* Volume */}
      <View style={styles.column}>
        <RemoteButton icon="add" size="medium" onPress={volumeUp} />
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            VOL
          </Text>
          {volume && (
            <Text style={[styles.value, { color: colors.text }]}>
              {volume.muted ? "🔇" : volume.volume}
            </Text>
          )}
        </View>
        <RemoteButton icon="remove" size="medium" onPress={volumeDown} />
      </View>

      {/* Mute */}
      <RemoteButton
        icon={volume?.muted ? "volume-mute" : "volume-medium"}
        size="medium"
        variant={volume?.muted ? "danger" : "default"}
        onPress={toggleMute}
      />

      {/* Channel */}
      <View style={styles.column}>
        <RemoteButton icon="chevron-up" size="medium" onPress={channelUp} />
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            CH
          </Text>
        </View>
        <RemoteButton icon="chevron-down" size="medium" onPress={channelDown} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.lg,
  },
  column: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  labelContainer: {
    alignItems: "center",
    minHeight: 36,
    justifyContent: "center",
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: "600",
  },
  value: {
    fontSize: FontSize.sm,
    fontWeight: "700",
  },
});

export default VolumeControl;
