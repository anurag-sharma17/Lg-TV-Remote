// Quick test script to debug LG TV WebSocket connection
const WebSocket = require("ws");

const TV_IP = "192.168.1.2";
const TV_PORT = 3000;

console.log(`\nConnecting to LG TV at ws://${TV_IP}:${TV_PORT}...\n`);

const ws = new WebSocket(`ws://${TV_IP}:${TV_PORT}`);

ws.on("open", () => {
  console.log("✓ WebSocket connected!");
  console.log("Sending registration message...\n");

  const registerMessage = {
    id: "register_1",
    type: "register",
    payload: {
      forcePairing: false,
      pairingType: "PROMPT",
    },
  };

  console.log("SENT:", JSON.stringify(registerMessage, null, 2));
  ws.send(JSON.stringify(registerMessage));
});

ws.on("message", (data) => {
  console.log("\n========== TV RESPONSE ==========");
  try {
    const parsed = JSON.parse(data.toString());
    console.log(JSON.stringify(parsed, null, 2));
  } catch {
    console.log(data.toString());
  }
  console.log("==================================\n");
});

ws.on("close", (code, reason) => {
  console.log(
    `\n✗ WebSocket closed. Code: ${code}, Reason: ${reason || "none"}`
  );
  process.exit(0);
});

ws.on("error", (err) => {
  console.log("\n✗ WebSocket error:", err.message);
});

// Keep alive for 30 seconds to wait for TV response
setTimeout(() => {
  console.log("\nTimeout - closing connection");
  ws.close();
}, 30000);
