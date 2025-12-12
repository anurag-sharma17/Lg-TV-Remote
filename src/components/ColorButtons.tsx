// Color Buttons Component (Red, Green, Yellow, Blue)
import React from "react";
import { StyleSheet, View } from "react-native";
import { Colors, Spacing } from "../constants/theme";
import { useRemoteControl } from "../hooks";
import { RemoteButton } from "./RemoteButton";

export function ColorButtons() {
  const { sendButton } = useRemoteControl();
  const colors = Colors.dark;

  return (
    <View style={styles.container}>
      <RemoteButton
        label="●"
        size="small"
        variant="colored"
        color={colors.buttonRed}
        onPress={() => sendButton("RED")}
      />
      <RemoteButton
        label="●"
        size="small"
        variant="colored"
        color={colors.buttonGreen}
        onPress={() => sendButton("GREEN")}
      />
      <RemoteButton
        label="●"
        size="small"
        variant="colored"
        color={colors.buttonYellow}
        onPress={() => sendButton("YELLOW")}
      />
      <RemoteButton
        label="●"
        size="small"
        variant="colored"
        color={colors.buttonBlue}
        onPress={() => sendButton("BLUE")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.md,
  },
});

export default ColorButtons;
