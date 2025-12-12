// WebSocket Proxy Server - Bridges React Native app to LG TV
// Run this on your computer, then connect your app to your computer's IP instead of TV IP

const WebSocket = require("ws");
const http = require("http");

const TV_IP = "192.168.1.2";
const TV_PORT = 3000;
const PROXY_PORT = 3333;

// Create HTTP server for React Native connections
const server = http.createServer();
const wss = new WebSocket.Server({ server });

console.log(`\n🌉 WebSocket Proxy Server Starting...`);
console.log(`📺 TV: ${TV_IP}:${TV_PORT}`);
console.log(`📱 Listening on port ${PROXY_PORT}\n`);

wss.on("connection", (clientSocket, req) => {
  console.log("📱 React Native app connected");

  // Connect to TV
  const tvSocket = new WebSocket(`ws://${TV_IP}:${TV_PORT}`);
  const messageBuffer = []; // Buffer messages until TV is connected

  tvSocket.on("open", () => {
    console.log("✓ Connected to TV");
    console.log("TV Socket readyState:", tvSocket.readyState);

    // Send any buffered messages
    if (messageBuffer.length > 0) {
      console.log(`Sending ${messageBuffer.length} buffered message(s)`);
      messageBuffer.forEach((data) => {
        const message = data.toString(); // Convert Buffer to string
        console.log("Sending buffered:", message);
        tvSocket.send(message);
      });
      messageBuffer.length = 0; // Clear buffer
    }
  });

  // Forward messages from React Native to TV
  clientSocket.on("message", (data) => {
    const message = data.toString(); // Convert Buffer to string
    console.log("📱 → 📺:", message);
    console.log("TV Socket readyState before send:", tvSocket.readyState);
    if (tvSocket.readyState === WebSocket.OPEN) {
      tvSocket.send(message);
      console.log("Message sent to TV");
    } else if (tvSocket.readyState === WebSocket.CONNECTING) {
      console.log("TV still connecting, buffering message...");
      messageBuffer.push(data);
    } else {
      console.log("❌ TV socket not open!");
    }
  });

  // Forward messages from TV to React Native
  tvSocket.on("message", (data) => {
    console.log("📺 → 📱:", data.toString());
    if (clientSocket.readyState === WebSocket.OPEN) {
      console.log("Forwarding to client...");
      clientSocket.send(data);
      console.log("Forwarded successfully");
    } else {
      console.log(
        "❌ Client socket not open, readyState:",
        clientSocket.readyState
      );
    }
  });

  // Handle errors and closures
  clientSocket.on("close", () => {
    console.log("📱 React Native disconnected");
    tvSocket.close();
  });

  tvSocket.on("close", (code, reason) => {
    console.log(`📺 TV connection closed: ${code} ${reason || "(no reason)"}`);
    console.log("Time:", new Date().toISOString());
    clientSocket.close();
  });

  clientSocket.on("error", (err) => {
    console.error("📱 Client error:", err.message);
  });

  tvSocket.on("error", (err) => {
    console.error("📺 TV error:", err.message);
  });
});

server.listen(PROXY_PORT, "0.0.0.0", () => {
  console.log(`✓ Proxy server running on port ${PROXY_PORT}`);
  console.log(`\n📱 In your app, connect to: YOUR_COMPUTER_IP:${PROXY_PORT}`);
  console.log(`   (Not the TV IP!)\n`);
});
