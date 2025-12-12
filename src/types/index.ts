// LG TV Remote App Types

export interface TVConfig {
  ip: string;
  mac?: string;
  name: string;
  clientKey?: string;
}

export interface ConnectionState {
  status: "disconnected" | "connecting" | "pairing" | "connected" | "error";
  error?: string;
}

export interface LGTVMessage {
  id: string;
  type: "register" | "request" | "subscribe" | "response" | "error";
  uri?: string;
  payload?: Record<string, unknown>;
}

export interface LGTVResponse {
  id: string;
  type: string;
  payload?: {
    returnValue?: boolean;
    clientKey?: string;
    [key: string]: unknown;
  };
  error?: string;
}

export interface AppInfo {
  id: string;
  title: string;
  icon: string;
  visible: boolean;
}

export interface VolumeInfo {
  volume: number;
  muted: boolean;
}

export interface ChannelInfo {
  channelNumber: string;
  channelName: string;
}

export interface InputInfo {
  id: string;
  label: string;
  connected: boolean;
}

export type RemoteButton =
  | "HOME"
  | "BACK"
  | "UP"
  | "DOWN"
  | "LEFT"
  | "RIGHT"
  | "ENTER"
  | "MENU"
  | "EXIT"
  | "VOLUMEUP"
  | "VOLUMEDOWN"
  | "MUTE"
  | "CHANNELUP"
  | "CHANNELDOWN"
  | "PLAY"
  | "PAUSE"
  | "STOP"
  | "REWIND"
  | "FASTFORWARD"
  | "RED"
  | "GREEN"
  | "YELLOW"
  | "BLUE"
  | "INFO"
  | "GUIDE"
  | "CC"
  | "NETFLIX"
  | "AMAZON"
  | "YOUTUBE"
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9";
