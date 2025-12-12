// Trackpad Component for pointer control
import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import { StyleSheet } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { BorderRadius, Colors, Shadows } from "../constants/theme";
import { useTrackpad } from "../hooks";

interface TrackpadProps {
  width?: number;
  height?: number;
}

export function Trackpad({ width = 280, height = 200 }: TrackpadProps) {
  const { move, click, scroll } = useTrackpad();
  const colors = Colors.dark;

  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.3);

  const lastX = useRef(0);
  const lastY = useRef(0);

  const panGesture = Gesture.Pan()
    .runOnJS(true)
    .onStart(() => {
      opacity.value = withSpring(0.6);
    })
    .onUpdate((event) => {
      const dx = event.translationX - lastX.current;
      const dy = event.translationY - lastY.current;
      lastX.current = event.translationX;
      lastY.current = event.translationY;
      move(dx, dy);
    })
    .onEnd(() => {
      lastX.current = 0;
      lastY.current = 0;
      opacity.value = withSpring(0.3);
    });

  const tapGesture = Gesture.Tap()
    .runOnJS(true)
    .onStart(() => {
      scale.value = withSpring(0.95);
    })
    .onEnd(() => {
      scale.value = withSpring(1);
      click();
    });

  const doubleTapGesture = Gesture.Tap()
    .runOnJS(true)
    .numberOfTaps(2)
    .onEnd(() => {
      click();
      setTimeout(() => click(), 50);
    });

  const composedGesture = Gesture.Race(
    doubleTapGesture,
    Gesture.Simultaneous(panGesture, tapGesture)
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <GestureHandlerRootView style={styles.container}>
      <GestureDetector gesture={composedGesture}>
        <Animated.View
          style={[
            styles.trackpad,
            { width, height, backgroundColor: colors.surfaceElevated },
            Shadows.md,
            animatedStyle,
          ]}
        >
          <Animated.View style={[styles.indicator, indicatorStyle]}>
            <Ionicons
              name="hand-left-outline"
              size={48}
              color={colors.textMuted}
            />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  trackpad: {
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  indicator: {
    position: "absolute",
  },
});

export default Trackpad;
