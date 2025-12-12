// TV Connection Context
// Global state management for TV connection

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import lgtvServiceNodeJS from "../services/LGTVServiceNodeJS";
import { AppSettings, storageService } from "../services/StorageService";
import type { AppInfo, ConnectionState, TVConfig, VolumeInfo } from "../types";

interface TVContextType {
  // Connection state
  connectionState: ConnectionState;
  tvConfig: TVConfig | null;
  savedTVs: TVConfig[];

  // TV data
  volume: VolumeInfo | null;
  apps: AppInfo[];

  // Settings
  settings: AppSettings;

  // Actions
  connect: (config: TVConfig) => Promise<void>;
  disconnect: () => void;
  refreshSavedTVs: () => Promise<void>;
  removeSavedTV: (ip: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  refreshVolume: () => Promise<void>;
  refreshApps: () => Promise<void>;
}

const TVContext = createContext<TVContextType | undefined>(undefined);

export function TVProvider({ children }: { children: ReactNode }) {
  const [connectionState, setConnectionState] = useState<ConnectionState>({
    status: "disconnected",
  });
  const [tvConfig, setTvConfig] = useState<TVConfig | null>(null);
  const [savedTVs, setSavedTVs] = useState<TVConfig[]>([]);
  const [volume, setVolume] = useState<VolumeInfo | null>(null);
  const [apps, setApps] = useState<AppInfo[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    hapticFeedback: true,
    trackpadSensitivity: 1.5,
    theme: "dark",
    autoConnect: true,
  });

  // Load saved data on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [savedSettings, savedConfig, allSavedTVs] = await Promise.all([
        storageService.getSettings(),
        storageService.getTVConfig(),
        storageService.getSavedTVs(),
      ]);

      setSettings(savedSettings);
      setSavedTVs(allSavedTVs);

      // Auto-connect if enabled and we have a saved config
      if (savedSettings.autoConnect && savedConfig?.clientKey) {
        setTvConfig(savedConfig);
        connect(savedConfig);
      }
    } catch (error) {
      console.error("Failed to load initial data:", error);
    }
  };

  const refreshVolume = useCallback(async () => {
    try {
      const volumeInfo = null; // TODO: implement getVolume in NodeJS service
      setVolume(volumeInfo);
    } catch (error) {
      console.error("Failed to get volume:", error);
    }
  }, []);

  const refreshApps = useCallback(async () => {
    try {
      const response = await lgtvServiceNodeJS.getApps();
      if (response.payload && Array.isArray(response.payload.launchPoints)) {
        const appList: AppInfo[] = response.payload.launchPoints.map(
          (app: any) => ({
            id: app.id,
            title: app.title,
            icon: app.icon,
            visible: app.visible !== false,
          })
        );
        setApps(appList);
        console.log(
          "Installed apps:",
          appList.map((app) => `${app.title}: ${app.id}`).join(", ")
        );
      }
    } catch (error) {
      console.error("Failed to get apps:", error);
    }
  }, []);

  const connect = useCallback(
    async (config: TVConfig) => {
      setConnectionState({ status: "connecting" });
      setTvConfig(config);

      try {
        await lgtvServiceNodeJS.connect(config, (status, error) => {
          switch (status) {
            case "connected":
              setConnectionState({ status: "connected" });

              // Save the config with the client key
              const clientKey = config.clientKey;
              const updatedConfig = { ...config, clientKey };
              setTvConfig(updatedConfig);
              storageService.saveTVConfig(updatedConfig);

              // Load TV data
              refreshVolume();
              refreshApps();
              break;

            case "pairing":
              setConnectionState({ status: "pairing" });
              break;

            case "disconnected":
              setConnectionState({ status: "disconnected" });
              break;

            case "error":
              setConnectionState({ status: "error", error });
              break;
          }
        });
      } catch (error) {
        setConnectionState({
          status: "error",
          error: error instanceof Error ? error.message : "Connection failed",
        });
      }
    },
    [refreshVolume, refreshApps]
  );

  const disconnect = useCallback(() => {
    lgtvServiceNodeJS.disconnect();
    setConnectionState({ status: "disconnected" });
    setVolume(null);
    setApps([]);
  }, []);

  const refreshSavedTVs = useCallback(async () => {
    const allSavedTVs = await storageService.getSavedTVs();
    setSavedTVs(allSavedTVs);
  }, []);

  const removeSavedTV = useCallback(
    async (ip: string) => {
      await storageService.removeSavedTV(ip);
      await refreshSavedTVs();
    },
    [refreshSavedTVs]
  );

  const updateSettings = useCallback(
    async (newSettings: Partial<AppSettings>) => {
      await storageService.saveSettings(newSettings);
      setSettings((prev) => ({ ...prev, ...newSettings }));
    },
    []
  );

  const value: TVContextType = {
    connectionState,
    tvConfig,
    savedTVs,
    volume,
    apps,
    settings,
    connect,
    disconnect,
    refreshSavedTVs,
    removeSavedTV,
    updateSettings,
    refreshVolume,
    refreshApps,
  };

  return <TVContext.Provider value={value}>{children}</TVContext.Provider>;
}

export function useTV() {
  const context = useContext(TVContext);
  if (context === undefined) {
    throw new Error("useTV must be used within a TVProvider");
  }
  return context;
}

export default TVContext;
