// LG TV Service using Node.js backend
// This service now communicates with the Node.js runtime on the device

import { LGTV_URIS } from "../constants/lgtvCommands";
import type { LGTVResponse, TVConfig } from "../types";
import { nodejsBridge } from "./NodeJSBridge";

type MessageCallback = (response: LGTVResponse) => void;
type ConnectionCallback = (
  status: "connected" | "disconnected" | "pairing" | "error",
  error?: string
) => void;

class LGTVServiceNodeJS {
  private messageId = 0;
  private callbacks: Map<string, MessageCallback> = new Map();
  private connectionCallback: ConnectionCallback | null = null;
  private config: TVConfig | null = null;
  private isConnecting = false;
  private hasRegistered = false;
  private isMuted = false;

  constructor() {
    // Start Node.js backend
    nodejsBridge.start();

    // Listen for messages from Node.js
    nodejsBridge.on("log", (data) => {
      console.log("[Node.js]", data.message);
    });

    nodejsBridge.on("connected", () => {
      console.log("TV socket connected");
    });

    nodejsBridge.on("registered", (data) => {
      console.log("Registered with client key:", data.clientKey);
      this.hasRegistered = true;
      this.isConnecting = false;

      if (data.clientKey) {
        this.config = { ...this.config!, clientKey: data.clientKey };
      }

      this.connectionCallback?.("connected");
    });

    nodejsBridge.on("message", (data) => {
      this.handleMessage(data.data);
    });

    nodejsBridge.on("error", (data) => {
      console.error("Node.js error:", data.message);
      this.connectionCallback?.("error", data.message);
    });

    nodejsBridge.on("disconnected", () => {
      console.log("TV disconnected");
      if (!this.hasRegistered) {
        this.connectionCallback?.("disconnected");
      }
    });
  }

  private getNextId(): string {
    return `msg_${++this.messageId}`;
  }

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
    this.hasRegistered = false;

    // Tell Node.js backend to connect
    nodejsBridge.send({
      type: "connect",
      ip: config.ip,
      clientKey: config.clientKey,
    });

    // Show pairing status
    this.connectionCallback?.("pairing");
  }

  disconnect(): void {
    nodejsBridge.send({ type: "disconnect" });
    this.config = null;
    this.hasRegistered = false;
  }

  private handleMessage(data: string): void {
    try {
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
    }
  }

  async request(
    uri: string,
    payload?: Record<string, unknown>
  ): Promise<LGTVResponse> {
    return new Promise((resolve, reject) => {
      const message = {
        id: this.getNextId(),
        type: "request",
        uri,
        payload: payload || {},
      };

      this.callbacks.set(message.id, (response) => {
        if (response.type === "error") {
          reject(new Error(response.error || "Request failed"));
        } else {
          resolve(response);
        }
      });

      nodejsBridge.send({
        type: "send",
        message,
      });
    });
  }

  async sendButton(button: string): Promise<void> {
    const message = {
      id: this.getNextId(),
      type: "button",
      name: button,
    };

    nodejsBridge.send({
      type: "send",
      message,
    });
  }

  // Volume controls
  async volumeUp(): Promise<void> {
    await this.request(LGTV_URIS.VOLUME_UP);
  }

  async volumeDown(): Promise<void> {
    await this.request(LGTV_URIS.VOLUME_DOWN);
  }

  async toggleMute(): Promise<void> {
    this.isMuted = !this.isMuted;
    await this.request(LGTV_URIS.SET_MUTE, { mute: this.isMuted });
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

  // Power
  async powerOff(): Promise<void> {
    await this.request(LGTV_URIS.POWER_OFF);
  }

  // App launch
  async launchApp(appId: string): Promise<void> {
    await this.request(LGTV_URIS.LAUNCH_APP, { id: appId });
  }

  // Get installed apps
  async getApps(): Promise<LGTVResponse> {
    return await this.request(LGTV_URIS.GET_APPS);
  }

  // Pointer controls
  sendPointerMove(dx: number, dy: number): void {
    const message = {
      id: this.getNextId(),
      type: "move",
      dx: Math.round(dx),
      dy: Math.round(dy),
    };

    nodejsBridge.send({
      type: "send",
      message,
    });
  }

  sendClick(): void {
    const message = {
      id: this.getNextId(),
      type: "click",
    };

    nodejsBridge.send({
      type: "send",
      message,
    });
  }

  sendScroll(dx: number, dy: number): void {
    const message = {
      id: this.getNextId(),
      type: "scroll",
      dx: Math.round(dx),
      dy: Math.round(dy),
    };

    nodejsBridge.send({
      type: "send",
      message,
    });
  }
}

export default new LGTVServiceNodeJS();
