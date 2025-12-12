// LG TV WebSocket Service
// Handles all communication with LG WebOS TVs

import {
  BUTTON_CODES,
  getFullRegistrationPayload,
  LGTV_URIS,
} from "../constants/lgtvCommands";
import type {
  AppInfo,
  LGTVMessage,
  LGTVResponse,
  RemoteButton,
  TVConfig,
  VolumeInfo,
} from "../types";

type MessageCallback = (response: LGTVResponse) => void;
type ConnectionCallback = (
  status: "connected" | "disconnected" | "pairing" | "error",
  error?: string
) => void;

class LGTVService {
  private ws: WebSocket | null = null;
  private pointerSocket: WebSocket | null = null;
  private messageId = 0;
  private callbacks: Map<string, MessageCallback> = new Map();
  private connectionCallback: ConnectionCallback | null = null;
  private config: TVConfig | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 2;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private isConnecting = false;
  private hasRegistered = false;
  private registrationSent = false;
  private useSecure = false; // Try secure connection on retry

  // Generate unique message ID
  private getNextId(): string {
    return `msg_${++this.messageId}`;
  }

  // Connect to TV
  async connect(
    config: TVConfig,
    onConnection: ConnectionCallback
  ): Promise<void> {
    if (this.isConnecting) {
      console.log("Already connecting...");
      return;
    }

    this.isConnecting = true;
    this.config = config;
    this.connectionCallback = onConnection;
    this.reconnectAttempts = 0;
    this.hasRegistered = false;
    this.registrationSent = false;
    this.useSecure = false;

    await this.establishConnection();
  }

  private async establishConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Check if IP already includes port (e.g., "192.168.1.13:3333")
        let wsUrl: string;
        if (this.config!.ip.includes(":")) {
          // IP already has port, use as-is
          const protocol = this.useSecure ? "wss" : "ws";
          wsUrl = `${protocol}://${this.config!.ip}`;
        } else {
          // No port specified, use default LG TV ports
          const protocol = this.useSecure ? "wss" : "ws";
          const port = this.useSecure ? 3001 : 3000;
          wsUrl = `${protocol}://${this.config!.ip}:${port}`;
        }
        console.log("Connecting to:", wsUrl);

        // React Native WebSocket - don't pass protocols parameter as it can cause issues
        this.ws = new WebSocket(wsUrl);

        const connectionTimeout = setTimeout(() => {
          if (this.ws?.readyState !== WebSocket.OPEN) {
            this.ws?.close();
            this.isConnecting = false;
            this.connectionCallback?.(
              "error",
              "Connection timeout. Make sure:\n• TV is ON (not standby)\n• LG Connect Apps is enabled in TV settings\n• IP address is correct"
            );
            reject(new Error("Connection timeout"));
          }
        }, 15000);

        this.ws.onopen = () => {
          clearTimeout(connectionTimeout);
          console.log("WebSocket connected, registering immediately...");
          // Send registration immediately - TV closes connection if we wait
          this.register();
        };

        this.ws.onmessage = (event) => {
          console.log("onmessage event.data type:", typeof event.data);
          console.log("onmessage event.data:", event.data);

          // Handle different data types that React Native WebSocket might provide
          let messageData: string;
          if (typeof event.data === "string") {
            messageData = event.data;
          } else if (event.data instanceof ArrayBuffer) {
            const decoder = new TextDecoder();
            messageData = decoder.decode(event.data);
          } else if (event.data instanceof Blob) {
            // For Blob, we'd need to use FileReader, but let's see if this is the issue first
            console.error("Received Blob data, not supported yet");
            return;
          } else {
            // Try to stringify it
            messageData = JSON.stringify(event.data);
          }

          this.handleMessage(messageData);
        };

        this.ws.onerror = (error) => {
          clearTimeout(connectionTimeout);
          console.error("WebSocket error:", error);
          this.isConnecting = false;

          // Don't try secure connection - most LG TVs don't support it properly with React Native
          this.connectionCallback?.(
            "error",
            "Cannot reach TV. Please check:\n• TV is powered ON\n• IP address is correct\n• LG Connect Apps is enabled"
          );
        };

        this.ws.onclose = (event) => {
          clearTimeout(connectionTimeout);
          console.log(
            "WebSocket closed, code:",
            event.code,
            "useSecure:",
            this.useSecure,
            "registrationSent:",
            this.registrationSent
          );

          // Give a moment for any pending messages to be processed
          // React Native WebSocket can fire close before message handlers
          setTimeout(() => {
            if (this.hasRegistered) {
              console.log(
                "Already registered, ignoring close during transition"
              );
              return;
            }

            this.isConnecting = false;

            // If we sent registration but TV closed connection immediately
            if (this.registrationSent && !this.hasRegistered) {
              this.connectionCallback?.(
                "error",
                "TV is closing the connection.\n\nPossible fixes:\n1. Restart your TV completely\n2. Go to TV Settings → General → External Device Manager → LG Connect Apps → Turn OFF then ON\n3. Check if TV firmware needs update"
              );
              return;
            }

            if (
              this.reconnectAttempts < this.maxReconnectAttempts &&
              this.config &&
              !this.hasRegistered
            ) {
              this.reconnectAttempts++;
              console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
              this.reconnectTimeout = setTimeout(() => {
                this.establishConnection();
              }, 2000);
            } else if (!this.hasRegistered) {
              this.connectionCallback?.("disconnected");
            }
          }, 200);
        };

        resolve();
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  // Register with the TV
  private register(): void {
    const registrationPayload = getFullRegistrationPayload(
      this.config?.clientKey
    );
    console.log("Registration payload:", JSON.stringify(registrationPayload));
    console.log("Client key from config:", this.config?.clientKey);

    const message: LGTVMessage = {
      id: this.getNextId(),
      type: "register",
      payload: registrationPayload,
    };

    this.callbacks.set(message.id, (response) => {
      if (response.type === "registered") {
        console.log("Registered successfully");
        this.isConnecting = false;
        this.hasRegistered = true;

        // Store client key for future connections
        if (response.payload?.["client-key"]) {
          const clientKey = response.payload["client-key"] as string;
          this.config = { ...this.config!, clientKey };
          this.connectionCallback?.("connected");

          // Connect pointer socket for button presses
          this.connectPointerSocket();
        }
      } else if (response.type === "error") {
        this.isConnecting = false;
        this.connectionCallback?.(
          "error",
          response.error || "Registration failed"
        );
      }
    });

    // TV is asking for pairing confirmation
    this.connectionCallback?.("pairing");
    this.registrationSent = true;
    this.send(message);
  }

  // Connect to pointer input socket for button presses and mouse control
  private async connectPointerSocket(): Promise<void> {
    const response = await this.request(LGTV_URIS.GET_POINTER_SOCKET);

    if (response.payload?.socketPath) {
      const socketPath = response.payload.socketPath as string;
      this.pointerSocket = new WebSocket(socketPath);

      this.pointerSocket.onopen = () => {
        console.log("Pointer socket connected");
      };

      this.pointerSocket.onerror = (error) => {
        console.error("Pointer socket error:", error);
      };

      this.pointerSocket.onclose = () => {
        console.log("Pointer socket closed");
        this.pointerSocket = null;
      };
    }
  }

  // Handle incoming messages
  private handleMessage(data: string): void {
    try {
      console.log("Raw message received:", data);
      console.log("Message type:", typeof data);
      console.log("First 50 chars:", data.substring(0, 50));

      const response: LGTVResponse = JSON.parse(data);
      console.log("Received:", response.type, response.id);

      const callback = this.callbacks.get(response.id);
      if (callback) {
        callback(response);
        if (response.type !== "subscribe") {
          this.callbacks.delete(response.id);
        }
      }
    } catch (error) {
      console.error("Failed to parse message:", error);
      console.error("Data was:", data);
    }
  }

  // Send message to TV
  private send(message: LGTVMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const messageStr = JSON.stringify(message);
      console.log("Sending:", message.type, message.uri || "");
      console.log("Message JSON:", messageStr);
      this.ws.send(messageStr);
    } else {
      console.error(
        "WebSocket not connected. ReadyState:",
        this.ws?.readyState
      );
    }
  }

  // Make a request to the TV
  async request(
    uri: string,
    payload?: Record<string, unknown>
  ): Promise<LGTVResponse> {
    return new Promise((resolve, reject) => {
      const message: LGTVMessage = {
        id: this.getNextId(),
        type: "request",
        uri,
        payload,
      };

      const timeout = setTimeout(() => {
        this.callbacks.delete(message.id);
        reject(new Error("Request timeout"));
      }, 5000);

      this.callbacks.set(message.id, (response) => {
        clearTimeout(timeout);
        resolve(response);
      });

      this.send(message);
    });
  }

  // Subscribe to TV events
  subscribe(uri: string, callback: (response: LGTVResponse) => void): string {
    const message: LGTVMessage = {
      id: this.getNextId(),
      type: "subscribe",
      uri,
    };

    this.callbacks.set(message.id, callback);
    this.send(message);

    return message.id;
  }

  // Send button press
  sendButton(button: RemoteButton): void {
    if (this.pointerSocket?.readyState === WebSocket.OPEN) {
      const buttonCode = BUTTON_CODES[button];
      if (buttonCode) {
        this.pointerSocket.send(`type:button\nname:${buttonCode}\n\n`);
      }
    } else {
      console.error("Pointer socket not connected");
      // Fallback: Try to reconnect pointer socket
      this.connectPointerSocket();
    }
  }

  // Send pointer move
  sendPointerMove(dx: number, dy: number): void {
    if (this.pointerSocket?.readyState === WebSocket.OPEN) {
      this.pointerSocket.send(
        `type:move\ndx:${Math.round(dx)}\ndy:${Math.round(dy)}\ndown:0\n\n`
      );
    }
  }

  // Send click
  sendClick(): void {
    if (this.pointerSocket?.readyState === WebSocket.OPEN) {
      this.pointerSocket.send("type:click\n\n");
    }
  }

  // Send scroll
  sendScroll(dx: number, dy: number): void {
    if (this.pointerSocket?.readyState === WebSocket.OPEN) {
      this.pointerSocket.send(
        `type:scroll\ndx:${Math.round(dx)}\ndy:${Math.round(dy)}\n\n`
      );
    }
  }

  // Volume controls
  async volumeUp(): Promise<void> {
    await this.request(LGTV_URIS.VOLUME_UP);
  }

  async volumeDown(): Promise<void> {
    await this.request(LGTV_URIS.VOLUME_DOWN);
  }

  async setVolume(volume: number): Promise<void> {
    await this.request(LGTV_URIS.SET_VOLUME, { volume });
  }

  async getVolume(): Promise<VolumeInfo> {
    const response = await this.request(LGTV_URIS.GET_VOLUME);
    return {
      volume: (response.payload?.volume as number) || 0,
      muted: (response.payload?.muted as boolean) || false,
    };
  }

  async setMute(mute: boolean): Promise<void> {
    await this.request(LGTV_URIS.SET_MUTE, { mute });
  }

  async toggleMute(): Promise<void> {
    const { muted } = await this.getVolume();
    await this.setMute(!muted);
  }

  // Channel controls
  async channelUp(): Promise<void> {
    await this.request(LGTV_URIS.CHANNEL_UP);
  }

  async channelDown(): Promise<void> {
    await this.request(LGTV_URIS.CHANNEL_DOWN);
  }

  // Media controls
  async play(): Promise<void> {
    await this.request(LGTV_URIS.PLAY);
  }

  async pause(): Promise<void> {
    await this.request(LGTV_URIS.PAUSE);
  }

  async stop(): Promise<void> {
    await this.request(LGTV_URIS.STOP);
  }

  async rewind(): Promise<void> {
    await this.request(LGTV_URIS.REWIND);
  }

  async fastForward(): Promise<void> {
    await this.request(LGTV_URIS.FAST_FORWARD);
  }

  // App controls
  async getApps(): Promise<AppInfo[]> {
    const response = await this.request(LGTV_URIS.GET_APPS);
    const apps = (response.payload?.apps as AppInfo[]) || [];
    return apps.filter((app) => app.visible !== false);
  }

  async launchApp(
    appId: string,
    params?: Record<string, unknown>
  ): Promise<void> {
    await this.request(LGTV_URIS.LAUNCH_APP, { id: appId, ...params });
  }

  async closeApp(appId: string): Promise<void> {
    await this.request(LGTV_URIS.CLOSE_APP, { id: appId });
  }

  // Power controls
  async powerOff(): Promise<void> {
    await this.request(LGTV_URIS.POWER_OFF);
  }

  async screenOff(): Promise<void> {
    await this.request(LGTV_URIS.SCREEN_OFF);
  }

  async screenOn(): Promise<void> {
    await this.request(LGTV_URIS.SCREEN_ON);
  }

  // Toast notifications
  async showToast(message: string): Promise<void> {
    await this.request(LGTV_URIS.SHOW_TOAST, { message });
  }

  // Input controls
  async getInputs(): Promise<{
    devices: Array<{ id: string; label: string; connected: boolean }>;
  }> {
    const response = await this.request(LGTV_URIS.GET_INPUTS);
    return {
      devices:
        (response.payload?.devices as Array<{
          id: string;
          label: string;
          connected: boolean;
        }>) || [],
    };
  }

  async setInput(inputId: string): Promise<void> {
    await this.request(LGTV_URIS.SET_INPUT, { inputId });
  }

  // Get stored client key
  getClientKey(): string | undefined {
    return this.config?.clientKey;
  }

  // Check if connected
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  // Disconnect
  disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }
    this.reconnectAttempts = this.maxReconnectAttempts; // Prevent reconnection

    if (this.pointerSocket) {
      this.pointerSocket.close();
      this.pointerSocket = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.callbacks.clear();
    this.isConnecting = false;
  }
}

// Export singleton instance
export const lgtvService = new LGTVService();
export default lgtvService;
