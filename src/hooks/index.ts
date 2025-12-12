// Custom hooks for the remote app

import * as Haptics from "expo-haptics";
import { useCallback } from "react";
import { useTV } from "../context/TVContext";
import lgtvServiceNodeJS from "../services/LGTVServiceNodeJS";
import type { RemoteButton } from "../types";

// Hook for haptic feedback
export function useHaptics() {
  const { settings } = useTV();

  const lightImpact = useCallback(() => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [settings.hapticFeedback]);

  const mediumImpact = useCallback(() => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [settings.hapticFeedback]);

  const heavyImpact = useCallback(() => {
    if (settings.hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  }, [settings.hapticFeedback]);

  const selection = useCallback(() => {
    if (settings.hapticFeedback) {
      Haptics.selectionAsync();
    }
  }, [settings.hapticFeedback]);

  const notification = useCallback(
    (type: "success" | "warning" | "error") => {
      if (settings.hapticFeedback) {
        const notificationType = {
          success: Haptics.NotificationFeedbackType.Success,
          warning: Haptics.NotificationFeedbackType.Warning,
          error: Haptics.NotificationFeedbackType.Error,
        }[type];
        Haptics.notificationAsync(notificationType);
      }
    },
    [settings.hapticFeedback]
  );

  return {
    lightImpact,
    mediumImpact,
    heavyImpact,
    selection,
    notification,
  };
}

// Hook for remote control actions
export function useRemoteControl() {
  const { connectionState, refreshVolume } = useTV();
  const haptics = useHaptics();

  const isConnected = connectionState.status === "connected";

  const sendButton = useCallback(
    (button: RemoteButton) => {
      if (!isConnected) return;
      haptics.lightImpact();
      lgtvServiceNodeJS.sendButton(button);
    },
    [isConnected, haptics]
  );

  const volumeUp = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.volumeUp();
    refreshVolume();
  }, [isConnected, haptics, refreshVolume]);

  const volumeDown = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.volumeDown();
    refreshVolume();
  }, [isConnected, haptics, refreshVolume]);

  const toggleMute = useCallback(async () => {
    if (!isConnected) return;
    haptics.mediumImpact();
    await lgtvServiceNodeJS.toggleMute();
    refreshVolume();
  }, [isConnected, haptics, refreshVolume]);

  const channelUp = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.channelUp();
  }, [isConnected, haptics]);

  const channelDown = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.channelDown();
  }, [isConnected, haptics]);

  const play = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.play();
  }, [isConnected, haptics]);

  const pause = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.pause();
  }, [isConnected, haptics]);

  const stop = useCallback(async () => {
    if (!isConnected) return;
    haptics.mediumImpact();
    await lgtvServiceNodeJS.stop();
  }, [isConnected, haptics]);

  const rewind = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.rewind();
  }, [isConnected, haptics]);

  const fastForward = useCallback(async () => {
    if (!isConnected) return;
    haptics.lightImpact();
    await lgtvServiceNodeJS.fastForward();
  }, [isConnected, haptics]);

  const powerOff = useCallback(async () => {
    if (!isConnected) return;
    haptics.heavyImpact();
    await lgtvServiceNodeJS.powerOff();
  }, [isConnected, haptics]);

  const launchApp = useCallback(
    async (appId: string) => {
      if (!isConnected) return;
      haptics.mediumImpact();
      await lgtvServiceNodeJS.launchApp(appId);
    },
    [isConnected, haptics]
  );

  return {
    sendButton,
    volumeUp,
    volumeDown,
    toggleMute,
    channelUp,
    channelDown,
    play,
    pause,
    stop,
    rewind,
    fastForward,
    powerOff,
    launchApp,
    isConnected,
  };
}

// Hook for trackpad
export function useTrackpad() {
  const { settings, connectionState } = useTV();
  const haptics = useHaptics();

  const isConnected = connectionState.status === "connected";

  const move = useCallback(
    (dx: number, dy: number) => {
      if (!isConnected) return;
      const sensitivity = settings.trackpadSensitivity;
      lgtvServiceNodeJS.sendPointerMove(dx * sensitivity, dy * sensitivity);
    },
    [isConnected, settings.trackpadSensitivity]
  );

  const click = useCallback(() => {
    if (!isConnected) return;
    haptics.lightImpact();
    lgtvServiceNodeJS.sendClick();
  }, [isConnected, haptics]);

  const scroll = useCallback(
    (dx: number, dy: number) => {
      if (!isConnected) return;
      lgtvServiceNodeJS.sendScroll(dx, dy);
    },
    [isConnected]
  );

  return {
    move,
    click,
    scroll,
    isConnected,
  };
}
