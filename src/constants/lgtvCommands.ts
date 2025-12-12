// LG TV SSAP Commands and URIs

export const LGTV_URIS = {
  // System
  POWER_OFF: "ssap://system/turnOff",
  GET_SYSTEM_INFO: "ssap://system/getSystemInfo",

  // Audio
  VOLUME_UP: "ssap://audio/volumeUp",
  VOLUME_DOWN: "ssap://audio/volumeDown",
  SET_VOLUME: "ssap://audio/setVolume",
  GET_VOLUME: "ssap://audio/getVolume",
  SET_MUTE: "ssap://audio/setMute",
  GET_MUTE: "ssap://audio/getMute",

  // TV Control
  CHANNEL_UP: "ssap://tv/channelUp",
  CHANNEL_DOWN: "ssap://tv/channelDown",
  GET_CHANNEL_LIST: "ssap://tv/getChannelList",
  GET_CURRENT_CHANNEL: "ssap://tv/getCurrentChannel",
  SET_CHANNEL: "ssap://tv/openChannel",

  // Apps
  GET_APPS: "ssap://com.webos.applicationManager/listApps",
  LAUNCH_APP: "ssap://com.webos.applicationManager/launch",
  GET_FOREGROUND_APP:
    "ssap://com.webos.applicationManager/getForegroundAppInfo",
  CLOSE_APP: "ssap://com.webos.applicationManager/close",

  // Inputs
  GET_INPUTS: "ssap://tv/getExternalInputList",
  SET_INPUT: "ssap://tv/switchInput",

  // Media Control
  PLAY: "ssap://media.controls/play",
  PAUSE: "ssap://media.controls/pause",
  STOP: "ssap://media.controls/stop",
  REWIND: "ssap://media.controls/rewind",
  FAST_FORWARD: "ssap://media.controls/fastForward",

  // Pointer/Input
  GET_POINTER_SOCKET:
    "ssap://com.webos.service.networkinput/getPointerInputSocket",

  // Toast
  SHOW_TOAST: "ssap://system.notifications/createToast",

  // Screen
  SCREEN_OFF: "ssap://com.webos.service.tv.power/turnOffScreen",
  SCREEN_ON: "ssap://com.webos.service.tv.power/turnOnScreen",
} as const;

// Button mappings for input socket
export const BUTTON_CODES: Record<string, string> = {
  HOME: "HOME",
  BACK: "BACK",
  UP: "UP",
  DOWN: "DOWN",
  LEFT: "LEFT",
  RIGHT: "RIGHT",
  ENTER: "ENTER",
  MENU: "MENU",
  EXIT: "EXIT",
  VOLUMEUP: "VOLUMEUP",
  VOLUMEDOWN: "VOLUMEDOWN",
  MUTE: "MUTE",
  CHANNELUP: "CHANNELUP",
  CHANNELDOWN: "CHANNELDOWN",
  PLAY: "PLAY",
  PAUSE: "PAUSE",
  STOP: "STOP",
  REWIND: "REWIND",
  FASTFORWARD: "FASTFORWARD",
  RED: "RED",
  GREEN: "GREEN",
  YELLOW: "YELLOW",
  BLUE: "BLUE",
  INFO: "INFO",
  GUIDE: "GUIDE",
  CC: "CC",
  "0": "0",
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
  "7": "7",
  "8": "8",
  "9": "9",
};

// App IDs for quick launch
export const APP_IDS = {
  NETFLIX: "netflix",
  YOUTUBE: "youtube.leanback.v4",
  AMAZON_PRIME: "amazon",
  DISNEY_PLUS: "com.disney.disneyplus-prod",
  HULU: "hulu",
  HBO_MAX: "com.hbo.hbomax",
  APPLE_TV: "com.apple.appletv",
  SPOTIFY: "spotify-beehive",
  PLEX: "cdp-30",
  BROWSER: "com.webos.app.browser",
  LIVE_TV: "com.webos.app.livetv",
  SETTINGS: "com.webos.app.settings",
} as const;

// Minimal registration payload - works with most LG WebOS TVs
// Some older TVs reject complex manifests, so we start simple
export const getRegistrationPayload = (clientKey?: string) => {
  const payload: Record<string, unknown> = {
    forcePairing: false,
    pairingType: "PROMPT",
    "client-key": clientKey || undefined,
  };

  // Remove undefined client-key for first-time pairing
  if (!clientKey) {
    delete payload["client-key"];
  }

  return payload;
};

// Full registration payload with manifest - use if minimal doesn't work
export const getFullRegistrationPayload = (clientKey?: string) => {
  const payload: Record<string, unknown> = {
    forcePairing: false,
    pairingType: "PROMPT",
    manifest: {
      manifestVersion: 1,
      appVersion: "1.0.0",
      permissions: [
        "CONTROL_AUDIO",
        "CONTROL_DISPLAY",
        "CONTROL_INPUT_JOYSTICK",
        "CONTROL_INPUT_MEDIA_PLAYBACK",
        "CONTROL_INPUT_MEDIA_RECORDING",
        "CONTROL_INPUT_TEXT",
        "CONTROL_INPUT_TV",
        "CONTROL_MOUSE_AND_KEYBOARD",
        "CONTROL_POWER",
        "READ_APP_STATUS",
        "READ_CURRENT_CHANNEL",
        "READ_INPUT_DEVICE_LIST",
        "READ_INSTALLED_APPS",
        "READ_NETWORK_STATE",
        "READ_RUNNING_APPS",
        "READ_TV_CHANNEL_LIST",
        "WRITE_NOTIFICATION_TOAST",
      ],
    },
  };

  if (clientKey) {
    payload["client-key"] = clientKey;
  }

  return payload;
};
