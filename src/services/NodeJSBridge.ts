// Bridge between React Native and Node.js backend
import nodejs from "nodejs-mobile-react-native";

type MessageHandler = (data: any) => void;

class NodeJSBridge {
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private isStarted = false;

  start() {
    if (this.isStarted) return;

    nodejs.start("main.js");
    this.isStarted = true;

    nodejs.channel.addListener("message", (msg: string) => {
      try {
        const data = JSON.parse(msg);
        const handlers = this.messageHandlers.get(data.type) || [];
        handlers.forEach((handler) => handler(data));
      } catch (error) {
        console.error("Failed to parse Node.js message:", error);
      }
    });
  }

  on(type: string, handler: MessageHandler) {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, []);
    }
    this.messageHandlers.get(type)!.push(handler);
  }

  off(type: string, handler: MessageHandler) {
    const handlers = this.messageHandlers.get(type);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  send(data: any) {
    nodejs.channel.send(JSON.stringify(data));
  }
}

export const nodejsBridge = new NodeJSBridge();
