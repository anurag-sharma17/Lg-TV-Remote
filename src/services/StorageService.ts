// Storage Service for persisting TV configurations
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { TVConfig } from "../types";

const STORAGE_KEYS = {
  TV_CONFIG: "@lgtv_remote:tv_config",
  SAVED_TVS: "@lgtv_remote:saved_tvs",
  SETTINGS: "@lgtv_remote:settings",
} as const;

export interface AppSettings {
  hapticFeedback: boolean;
  trackpadSensitivity: number;
  theme: "dark" | "light";
  autoConnect: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  hapticFeedback: true,
  trackpadSensitivity: 1.5,
  theme: "dark",
  autoConnect: true,
};

class StorageService {
  // Save current TV configuration
  async saveTVConfig(config: TVConfig): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.TV_CONFIG,
        JSON.stringify(config)
      );

      // Also add to saved TVs list
      const savedTVs = await this.getSavedTVs();
      const existingIndex = savedTVs.findIndex((tv) => tv.ip === config.ip);

      if (existingIndex >= 0) {
        savedTVs[existingIndex] = config;
      } else {
        savedTVs.push(config);
      }

      await AsyncStorage.setItem(
        STORAGE_KEYS.SAVED_TVS,
        JSON.stringify(savedTVs)
      );
    } catch (error) {
      console.error("Failed to save TV config:", error);
      throw error;
    }
  }

  // Get current TV configuration
  async getTVConfig(): Promise<TVConfig | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TV_CONFIG);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Failed to get TV config:", error);
      return null;
    }
  }

  // Get all saved TVs
  async getSavedTVs(): Promise<TVConfig[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SAVED_TVS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Failed to get saved TVs:", error);
      return [];
    }
  }

  // Remove a saved TV
  async removeSavedTV(ip: string): Promise<void> {
    try {
      const savedTVs = await this.getSavedTVs();
      const filtered = savedTVs.filter((tv) => tv.ip !== ip);
      await AsyncStorage.setItem(
        STORAGE_KEYS.SAVED_TVS,
        JSON.stringify(filtered)
      );

      // If this was the current TV, clear it
      const currentConfig = await this.getTVConfig();
      if (currentConfig?.ip === ip) {
        await AsyncStorage.removeItem(STORAGE_KEYS.TV_CONFIG);
      }
    } catch (error) {
      console.error("Failed to remove saved TV:", error);
      throw error;
    }
  }

  // Save app settings
  async saveSettings(settings: Partial<AppSettings>): Promise<void> {
    try {
      const current = await this.getSettings();
      const updated = { ...current, ...settings };
      await AsyncStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify(updated)
      );
    } catch (error) {
      console.error("Failed to save settings:", error);
      throw error;
    }
  }

  // Get app settings
  async getSettings(): Promise<AppSettings> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) }
        : DEFAULT_SETTINGS;
    } catch (error) {
      console.error("Failed to get settings:", error);
      return DEFAULT_SETTINGS;
    }
  }

  // Clear all data
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.TV_CONFIG,
        STORAGE_KEYS.SAVED_TVS,
        STORAGE_KEYS.SETTINGS,
      ]);
    } catch (error) {
      console.error("Failed to clear storage:", error);
      throw error;
    }
  }
}

export const storageService = new StorageService();
export default storageService;
