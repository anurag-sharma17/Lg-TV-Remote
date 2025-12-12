// D-Pad Component for navigation
import React from "react";
import { StyleSheet, View } from "react-native";
import { BorderRadius, Colors } from "../constants/theme";
import { useRemoteControl } from "../hooks";
import { RemoteButton } from "./RemoteButton";

export function DPad() {
  const { sendButton } = useRemoteControl();
  const colors = Colors.dark;

  return (
    <View style={styles.container}>
      {/* Up */}
      <View style={styles.row}>
        <RemoteButton
          icon="chevron-up"
          size="large"
          onPress={() => sendButton("UP")}
        />
      </View>

      {/* Left, OK, Right */}
      <View style={styles.row}>
        <RemoteButton
          icon="chevron-back"
          size="large"
          onPress={() => sendButton("LEFT")}
        />
        <RemoteButton
          label="OK"
          size="large"
          variant="primary"
          onPress={() => sendButton("ENTER")}
          style={styles.okButton}
        />
        <RemoteButton
          icon="chevron-forward"
          size="large"
          onPress={() => sendButton("RIGHT")}
        />
      </View>

      {/* Down */}
      <View style={styles.row}>
        <RemoteButton
          icon="chevron-down"
          size="large"
          onPress={() => sendButton("DOWN")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 4,
  },
  row: {
    flexDirection: "row",
    gap: 4,
  },
  okButton: {
    borderRadius: BorderRadius.full,
  },
});

export default DPad;
