# LG TV Remote App 📺

A **production-ready** remote control app for LG Smart TVs (WebOS) built with React Native, Expo, and embedded Node.js. Control your TV directly from your phone when connected to the same WiFi network - no proxy server needed!

![React Native](https://img.shields.io/badge/React_Native-0.81-blue)
![Expo](https://img.shields.io/badge/Expo-54-000020)
![Node.js](https://img.shields.io/badge/Node.js-Embedded-green)
![License](https://img.shields.io/badge/License-MIT-green)

## 🌟 What Makes This Special

This app uses **embedded Node.js** via `nodejs-mobile-react-native` to run a full Node.js runtime directly inside the Android app. This allows it to use the native `ws` library for WebSocket connections, which is required for LG TV compatibility (React Native's WebSocket implementation doesn't work with LG TVs due to protocol differences).

**No proxy server, no backend, no cloud services** - everything runs directly on your phone!

## ✨ Features

### 🎮 Full Remote Control

- **D-Pad Navigation** - Navigate TV menus with directional buttons
- **Trackpad Mode** - Use your phone screen as a mouse/pointer for smart features
- **Numpad** - Enter channel numbers directly
- **Volume & Channel Controls** - Quick access buttons with mute toggle

### 📱 Smart Features

- **Quick App Launch** - One-tap access to:
  - Netflix
  - YouTube
  - Amazon Prime Video
  - Web Browser
- **Media Controls** - Play, pause, rewind, fast-forward
- **Power Control** - Turn off your TV remotely
- **Haptic Feedback** - Feel every button press

### 💾 Convenience

- **Save Multiple TVs** - Store and switch between multiple LG TVs
- **Auto-Connect** - Automatically reconnect to your last TV
- **Persistent Pairing** - Pair once, connect forever (no re-pairing needed)
- **Direct Connection** - Connects directly to TV, no cloud or proxy needed

## 📱 Installation

### For Users (Install APK)

1. **Download** the `app-release.apk` file
2. **Transfer** to your Android phone (via USB, cloud, email, etc.)
3. **Enable** "Install from Unknown Sources" in Settings → Security
4. **Install** by opening the APK file
5. **Connect** to your TV (see instructions below)

### For Developers (Build from Source)

#### Prerequisites

- Node.js 18+ installed
- Java JDK 21 (required for Android builds)
- Android SDK and NDK 27+ installed
- An LG Smart TV (WebOS 3.0 or later)
- Your phone and TV must be on the **same WiFi network**

#### Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd myRemoteApp

# Install dependencies
npm install

# IMPORTANT: Apply nodejs-mobile fixes (see below)
```

#### Required nodejs-mobile Fixes

After `npm install`, you need to apply these fixes to `node_modules/nodejs-mobile-react-native/android/build.gradle`:

1. **Remove x86 architectures** (nodejs-mobile only supports ARM):

   - Line 71: Change `abiFilters` to only include ARM architectures
   - Line 266: Update fallback to exclude x86

2. **Add Windows support** (if building on Windows):
   - Add Windows OS checks for native module builds

See the commit history for exact changes, or contact the maintainer for the patch file.

## 📺 Connecting to Your TV

### Find Your TV's IP Address

1. On your LG TV, go to:
   - **Settings** → **Network** → **WiFi Connection**
   - Or **Settings** → **All Settings** → **General** → **Network**
2. Select your connected network
3. Note the **IP Address** (e.g., `192.168.1.2`)

### First-Time Connection

1. Open the app and go to **Connect** screen
2. Enter your TV's **IP address** (just the IP, no port needed)
3. Give it a friendly name (optional)
4. Tap **Connect**
5. **IMPORTANT**: Look at your TV screen
6. **Accept** the pairing request that appears on your TV
7. App will save the connection for future use

### Reconnecting

Once paired, the app will automatically reconnect to your TV whenever:

- You open the app
- Your TV is powered on
- Both devices are on the same WiFi network

## 🔧 How It Works

### Architecture Overview

```
┌─────────────────────────────────────┐
│   React Native UI (TypeScript)     │
│   - Components, Screens, Context   │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│   NodeJS Bridge (TypeScript)       │
│   - Message passing interface      │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│   Embedded Node.js Runtime (JS)    │
│   - WebSocket client (ws library)  │
│   - SSAP protocol implementation   │
│   - TV connection management       │
└──────────────┬──────────────────────┘
               │
               ↓ WebSocket (port 3000)
┌─────────────────────────────────────┐
│         LG WebOS TV                 │
│   - SSAP protocol server            │
│   - Input handler                   │
│   - App launcher                    │
└─────────────────────────────────────┘
```

### Communication Flow

1. **Registration**: Sends registration with full permissions to TV
2. **Pairing**: TV displays prompt; user accepts on TV screen
3. **Client Key**: TV returns a client key for future auto-authentication
4. **Main Socket**: Handles all commands (volume, channels, apps, etc.)
5. **Pointer Socket**: Separate connection for trackpad/mouse control

### Why Embedded Node.js?

LG TVs use the **SSAP (Simple Service Access Protocol)** which requires specific WebSocket sub-protocols and headers that React Native's built-in WebSocket doesn't support. The native Node.js `ws` library handles this correctly, so we embed a full Node.js runtime using `nodejs-mobile-react-native`.

## 🛠️ Building for Production

### Android Release APK

```bash
# Set JAVA_HOME
$env:JAVA_HOME="C:\Program Files\Java\jdk-21"  # Windows
# or
export JAVA_HOME=/path/to/jdk-21               # macOS/Linux

# Build release APK
npx expo run:android --variant release

# Output will be at:
# android/app/build/outputs/apk/release/app-release.apk
```

### Build Configuration

The app is configured to build for **ARM architectures only**:

- `armeabi-v7a` (32-bit ARM)
- `arm64-v8a` (64-bit ARM)

This covers 99%+ of Android devices. x86/x86_64 are excluded because nodejs-mobile doesn't provide binaries for those architectures.

### APK Signing

For production distribution, you should:

1. Generate a release keystore:

```bash
keytool -genkey -v -keystore release.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

2. Configure in `android/app/build.gradle`:

```gradle
signingConfigs {
    release {
        storeFile file('release.keystore')
        storePassword 'your-password'
        keyAlias 'my-key-alias'
        keyPassword 'your-password'
    }
}
```

**Never commit your keystore or passwords to Git!**

## 📁 Project Structure

```
myRemoteApp/
├── app/                          # Expo Router screens
│   ├── _layout.tsx               # Root layout with providers
│   ├── index.tsx                 # Main remote control screen
│   ├── connect.tsx               # TV connection/pairing screen
│   └── settings.tsx              # Settings & saved TVs
├── src/
│   ├── components/               # UI components
│   │   ├── RemoteButton.tsx      # Generic remote button
│   │   ├── DPad.tsx              # Directional pad
│   │   ├── Trackpad.tsx          # Touch-based pointer control
│   │   ├── VolumeControl.tsx     # Volume up/down/mute
│   │   ├── MediaControls.tsx     # Play/pause/stop/etc
│   │   ├── QuickApps.tsx         # Netflix, YouTube, etc.
│   │   ├── Numpad.tsx            # Number buttons (0-9)
│   │   ├── ColorButtons.tsx      # Red/Green/Yellow/Blue
│   │   └── ConnectionStatus.tsx  # Connection indicator
│   ├── services/
│   │   ├── NodeJSBridge.ts       # Bridge to Node.js runtime
│   │   ├── LGTVServiceNodeJS.ts  # TV control service
│   │   └── StorageService.ts     # AsyncStorage wrapper
│   ├── context/
│   │   └── TVContext.tsx         # Global TV state
│   ├── hooks/
│   │   └── index.ts              # useRemoteControl, useHaptic
│   ├── constants/
│   │   ├── lgtvCommands.ts       # LG WebOS SSAP commands
│   │   └── theme.ts              # Colors & styling
│   └── types/
│       └── index.ts              # TypeScript definitions
├── nodejs-assets/
│   └── nodejs-project/
│       ├── main.js               # Embedded Node.js entry point
│       └── package.json          # Node.js dependencies (ws)
└── android/                      # Native Android project
    └── app/
        └── build.gradle          # Build config (ARM-only)
```

## 📝 Supported LG TV Commands

### Navigation

| Command            | Description        |
| ------------------ | ------------------ |
| Up/Down/Left/Right | D-Pad navigation   |
| Enter/OK           | Select/Confirm     |
| Back               | Go back one screen |
| Home               | Return to TV home  |
| Exit               | Close current app  |

### Media

| Command      | Description    |
| ------------ | -------------- |
| Play         | Play content   |
| Pause        | Pause playback |
| Stop         | Stop playback  |
| Rewind       | Skip backward  |
| Fast Forward | Skip forward   |

### Volume & Channels

| Command         | Description          |
| --------------- | -------------------- |
| Volume Up/Down  | Adjust volume        |
| Mute            | Toggle mute          |
| Channel Up/Down | Change channels      |
| 0-9             | Direct channel input |

### Apps

- Launch Netflix, YouTube, Prime Video, Browser
- Query installed apps
- Launch any app by ID

### Power

- Turn Off TV (standby mode)

## 🐛 Troubleshooting

### Can't connect to TV?

**✅ Check these first:**

- TV is powered ON (not in standby)
- Phone and TV are on the SAME WiFi network
- IP address is correct (no port number needed)
- TV's WiFi is working (test with other devices)

**Try:**

- Restart your TV
- Restart the app
- Re-enter the IP address
- Check if TV has firmware updates

### Pairing prompt doesn't appear?

**Possible causes:**

- TV is already paired with another device (max limit reached)
- TV's network features are disabled
- Firewall blocking port 3000

**Solutions:**

- Delete old pairings on TV: Settings → Network → Device Connector
- Enable "LG Connect Apps" in TV settings
- Wait 5-10 seconds - prompt can be slow to appear

### Buttons not working?

**Check:**

- Connection status indicator is GREEN
- Some buttons only work in specific contexts:
  - Media controls: Only in video apps
  - Channel buttons: Only in Live TV
  - Back/Exit: May not work on TV home screen

### App crashes on startup?

**Possible causes:**

- nodejs-mobile module not properly installed
- Missing ARM architecture support

**Solutions:**

- Reinstall the app
- Clear app data: Settings → Apps → LG TV Remote → Storage → Clear Data
- Rebuild from source with proper nodejs-mobile configuration

### Trackpad not responsive?

**Check:**

- You're connected to TV (pointer socket requires main connection)
- Some TVs disable pointer when certain apps are open
- Try pressing OK button first to activate pointer

### Build errors (developers)?

**Common issues:**

1. **"Missing libnode.so for x86"**

   - Solution: Ensure `build.gradle` excludes x86 architectures

2. **"GradleException" errors**

   - Solution: Apply OS detection fixes to nodejs-mobile build.gradle

3. **"JAVA_HOME not set"**

   - Solution: Set JAVA_HOME to JDK 21 path

4. **Node.js version mismatch**
   - Solution: nodejs-mobile requires Node.js 18 for building

## 🔐 Security & Privacy

- **No data collection**: App doesn't send any data to external servers
- **Local only**: All communication is direct between your phone and TV
- **No internet required**: Works completely offline (on local WiFi)
- **Stored data**: Only saves TV IP addresses and pairing keys locally
- **Permissions**: Only requires network access (no location, camera, contacts, etc.)

## 🎨 Customization

### Change Colors

Edit `src/constants/theme.ts`:

```typescript
export const Colors = {
  dark: {
    primary: "#a855f7", // Purple accent
    background: "#0a0a0a", // Almost black
    surface: "#1a1a1a", // Dark gray
    // ... customize all colors
  },
};
```

### Add Quick Launch Apps

1. Find your app ID by launching it via the app and checking logs
2. Edit `src/constants/lgtvCommands.ts`:

```typescript
export const APP_IDS = {
  NETFLIX: "netflix",
  YOUTUBE: "youtube.leanback.v4",
  PRIME: "amazon",
  BROWSER: "com.webos.app.browser",
  SPOTIFY: "spotify-beehive", // Add your app
};
```

3. Edit `src/components/QuickApps.tsx` to add the button

### Adjust Haptic Feedback

Edit `src/hooks/index.ts`:

```typescript
export const useHaptic = () => {
  const trigger = (type: "light" | "medium" | "heavy" = "light") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  return { trigger };
};
```

## 📄 License

This project is open source under the MIT License.

## 🙏 Acknowledgments

- [LG WebOS Documentation](https://webostv.developer.lge.com/) - Official TV API docs
- [nodejs-mobile-react-native](https://github.com/JaneaSystems/nodejs-mobile-react-native) - Embedded Node.js
- [Expo](https://expo.dev/) - React Native framework
- [ws](https://github.com/websockets/ws) - WebSocket client library

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on a real LG TV
5. Submit a pull request

### Areas for Improvement

- iOS support (requires nodejs-mobile iOS configuration)
- More quick launch apps
- TV discovery (automatic IP detection)
- Multi-device sync
- Custom button layouts

## 📧 Support

Having issues? Please:

1. Check the Troubleshooting section above
2. Search existing issues on GitHub
3. Create a new issue with:
   - Your TV model and WebOS version
   - Android version
   - Complete error logs
   - Steps to reproduce

---

**Made with ❤️ for LG TV owners**

_Note: This is an unofficial app and is not affiliated with or endorsed by LG Electronics._

## 📁 Project Structure

```
myRemoteApp/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout with providers
│   ├── index.tsx           # Main remote control screen
│   ├── connect.tsx         # TV connection/pairing screen
│   └── settings.tsx        # App settings screen
├── src/
│   ├── components/         # UI components
│   │   ├── RemoteButton.tsx
│   │   ├── DPad.tsx
│   │   ├── Trackpad.tsx
│   │   ├── VolumeControl.tsx
│   │   ├── MediaControls.tsx
│   │   ├── QuickApps.tsx
│   │   ├── Numpad.tsx
│   │   ├── ColorButtons.tsx
│   │   └── ConnectionStatus.tsx
│   ├── services/           # Core services
│   │   ├── LGTVService.ts  # WebSocket communication
│   │   └── StorageService.ts
│   ├── context/            # React Context
│   │   └── TVContext.tsx
│   ├── hooks/              # Custom hooks
│   │   └── index.ts
│   ├── constants/          # App constants
│   │   ├── lgtvCommands.ts # LG WebOS commands
│   │   └── theme.ts        # Colors & styling
│   └── types/              # TypeScript types
│       └── index.ts
└── assets/                 # Images and fonts
```

## 🔧 How It Works

This app communicates with LG WebOS TVs using the **SSAP (Simple Service Access Protocol)** over WebSockets:

1. **Connection**: Opens a WebSocket connection to your TV on port 3000
2. **Pairing**: Sends a registration request; the TV shows a prompt to accept
3. **Authentication**: Once paired, receives a client key for future auto-connections
4. **Control**: Sends SSAP commands to control volume, apps, navigation, etc.
5. **Pointer**: Uses a separate WebSocket for mouse/pointer control

## 🎨 Customization

### Theme

Edit `src/constants/theme.ts` to customize colors:

```typescript
export const Colors = {
  dark: {
    primary: "#a855f7", // Change primary color
    background: "#0a0a0a", // Change background
    // ... more colors
  },
};
```

### Quick Apps

Edit `src/constants/lgtvCommands.ts` to add/modify quick launch apps:

```typescript
export const APP_IDS = {
  NETFLIX: "netflix",
  YOUTUBE: "youtube.leanback.v4",
  // Add your own apps here
};
```

## 🛠️ Building for Production

### Android APK

```bash
npx expo build:android -t apk
```

### iOS (requires Apple Developer account)

```bash
npx expo build:ios
```

### EAS Build (recommended)

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

## 📝 Supported LG TV Commands

| Category   | Commands                                             |
| ---------- | ---------------------------------------------------- |
| Power      | Turn Off, Screen On/Off                              |
| Navigation | Up, Down, Left, Right, Enter, Back, Home, Menu, Exit |
| Volume     | Volume Up/Down, Mute                                 |
| Channels   | Channel Up/Down, Number Input                        |
| Media      | Play, Pause, Stop, Rewind, Fast Forward              |
| Apps       | Launch any installed app                             |
| Pointer    | Mouse movement, Click, Scroll                        |

## 🐛 Troubleshooting

### Can't connect to TV?

- ✅ Make sure TV is **powered on** (not in standby)
- ✅ Verify phone and TV are on the **same WiFi network**
- ✅ Check the IP address is correct
- ✅ Try restarting your TV

### Pairing prompt doesn't appear?

- ✅ The prompt may take a few seconds to appear
- ✅ Look at the top of the TV screen
- ✅ Try disconnecting and reconnecting

### Buttons not working?

- ✅ Make sure you're connected (green status indicator)
- ✅ Some buttons only work in specific contexts (e.g., media controls in video apps)

## 📄 License

This project is **free** and open source. Use it however you like!

## 🙏 Acknowledgments

- [LG WebOS Documentation](https://webostv.developer.lge.com/)
- [Expo](https://expo.dev/) - Amazing React Native framework
- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) - For the trackpad

---

Made with ❤️ for LG TV owners
