// Numpad Component for channel input
import React from "react";
import { StyleSheet, View } from "react-native";
import { Spacing } from "../constants/theme";
import { useRemoteControl } from "../hooks";
import type { RemoteButton as RemoteButtonType } from "../types";
import { RemoteButton } from "./RemoteButton";

export function Numpad() {
  const { sendButton } = useRemoteControl();

  const rows = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["", "0", ""],
  ];

  return (
    <View style={styles.container}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((num, colIndex) =>
            num ? (
              <RemoteButton
                key={num}
                label={num}
                size="medium"
                onPress={() => sendButton(num as RemoteButtonType)}
              />
            ) : (
              <View key={`empty-${colIndex}`} style={styles.emptySpace} />
            )
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  emptySpace: {
    width: 56,
    height: 56,
  },
});

export default Numpad;
