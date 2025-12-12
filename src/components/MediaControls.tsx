// Media Controls Component
import React from "react";
import { StyleSheet, View } from "react-native";
import { Spacing } from "../constants/theme";
import { useRemoteControl } from "../hooks";
import { RemoteButton } from "./RemoteButton";

export function MediaControls() {
  const { play, pause, stop, rewind, fastForward } = useRemoteControl();

  return (
    <View style={styles.container}>
      <RemoteButton icon="play-back" size="medium" onPress={rewind} />
      <RemoteButton
        icon="play"
        size="medium"
        variant="primary"
        onPress={play}
      />
      <RemoteButton icon="pause" size="medium" onPress={pause} />
      <RemoteButton icon="stop" size="medium" variant="danger" onPress={stop} />
      <RemoteButton icon="play-forward" size="medium" onPress={fastForward} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
});

export default MediaControls;
