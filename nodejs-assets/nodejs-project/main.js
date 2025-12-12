// Node.js backend running on the device
// This uses the 'ws' library which works perfectly with LG TVs
const rn_bridge = require("rn-bridge");
const WebSocket = require("ws");

let tvSocket = null;
let pointerSocket = null;
let clientKey = null;
let messageId = 0;

// Listen for messages from React Native
rn_bridge.channel.on("message", (msg) => {
  try {
    const data = JSON.parse(msg);

    rn_bridge.channel.send(
      JSON.stringify({
        type: "log",
        message: `Received command: ${data.type}`,
      })
    );

    switch (data.type) {
      case "connect":
        if (!data.ip) {
          rn_bridge.channel.send(
            JSON.stringify({
              type: "error",
              message: "No IP address provided",
            })
          );
          return;
        }
        connectToTV(data.ip, data.clientKey);
        break;
      case "send":
        sendToTV(data.message);
        break;
      case "disconnect":
        disconnectFromTV();
        break;
    }
  } catch (error) {
    rn_bridge.channel.send(
      JSON.stringify({
        type: "error",
        message: `Error handling message: ${error.message}`,
      })
    );
  }
});

function connectToTV(ip, savedClientKey) {
  if (!ip) {
    rn_bridge.channel.send(
      JSON.stringify({
        type: "error",
        message: "Invalid IP address",
      })
    );
    return;
  }

  if (tvSocket) {
    tvSocket.close();
  }

  // Strip port if user included it (e.g., "192.168.1.2:3333" -> "192.168.1.2")
  const cleanIp = ip.split(":")[0];

  clientKey = savedClientKey;
  const wsUrl = `ws://${cleanIp}:3000`;

  rn_bridge.channel.send(
    JSON.stringify({
      type: "log",
      message: `Connecting to ${wsUrl}`,
    })
  );

  try {
    tvSocket = new WebSocket(wsUrl);
  } catch (error) {
    rn_bridge.channel.send(
      JSON.stringify({
        type: "error",
        message: `Failed to create WebSocket: ${error.message}`,
      })
    );
    return;
  }

  tvSocket.on("open", () => {
    rn_bridge.channel.send(
      JSON.stringify({
        type: "log",
        message: "Connected to TV",
      })
    );

    rn_bridge.channel.send(
      JSON.stringify({
        type: "connected",
      })
    );

    // Send registration
    register();
  });

  tvSocket.on("message", (data) => {
    const message = data.toString();
    rn_bridge.channel.send(
      JSON.stringify({
        type: "log",
        message: `Received: ${message.substring(0, 100)}`,
      })
    );

    // Forward to React Native
    rn_bridge.channel.send(
      JSON.stringify({
        type: "message",
        data: message,
      })
    );

    // Check if this is a registration response
    try {
      const response = JSON.parse(message);
      if (
        response.type === "registered" &&
        response.payload &&
        response.payload["client-key"]
      ) {
        clientKey = response.payload["client-key"];
        rn_bridge.channel.send(
          JSON.stringify({
            type: "registered",
            clientKey: clientKey,
          })
        );

        // Immediately request pointer socket
        requestPointerSocket();
      }

      // Check if this is a pointer socket response
      if (
        response.type === "response" &&
        response.payload &&
        response.payload.socketPath
      ) {
        connectPointerSocket(response.payload.socketPath);
      }
    } catch (e) {
      // Not JSON, ignore
    }
  });

  tvSocket.on("error", (error) => {
    rn_bridge.channel.send(
      JSON.stringify({
        type: "error",
        message: error.message,
      })
    );
  });

  tvSocket.on("close", (code, reason) => {
    rn_bridge.channel.send(
      JSON.stringify({
        type: "log",
        message: `TV connection closed: ${code} ${reason || ""}`,
      })
    );

    rn_bridge.channel.send(
      JSON.stringify({
        type: "disconnected",
      })
    );
  });
}

function register() {
  const payload = {
    forcePairing: false,
    pairingType: "PROMPT",
    manifest: {
      manifestVersion: 1,
      appVersion: "1.0.0",
      permissions: [
        "LAUNCH",
        "LAUNCH_WEBAPP",
        "APP_TO_APP",
        "CLOSE",
        "TEST_OPEN",
        "TEST_PROTECTED",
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
        "READ_POWER_STATE",
        "READ_COUNTRY_INFO",
      ],
    },
  };

  if (clientKey) {
    payload["client-key"] = clientKey;
  }

  const message = {
    id: `msg_${++messageId}`,
    type: "register",
    payload: payload,
  };

  rn_bridge.channel.send(
    JSON.stringify({
      type: "log",
      message: "Sending registration",
    })
  );

  if (tvSocket && tvSocket.readyState === WebSocket.OPEN) {
    tvSocket.send(JSON.stringify(message));
  }
}

function sendToTV(message) {
  // Handle different message types
  if (
    message.type === "button" ||
    message.type === "move" ||
    message.type === "click" ||
    message.type === "scroll"
  ) {
    // Send through pointer socket
    sendToPointerSocket(message);
  } else {
    // Send through main socket (SSAP requests)
    if (tvSocket && tvSocket.readyState === WebSocket.OPEN) {
      tvSocket.send(JSON.stringify(message));
    } else {
      rn_bridge.channel.send(
        JSON.stringify({
          type: "error",
          message: "TV not connected",
        })
      );
    }
  }
}

function requestPointerSocket() {
  if (tvSocket && tvSocket.readyState === WebSocket.OPEN) {
    const request = {
      id: `msg_${++messageId}`,
      type: "request",
      uri: "ssap://com.webos.service.networkinput/getPointerInputSocket",
    };

    rn_bridge.channel.send(
      JSON.stringify({
        type: "log",
        message: "Requesting pointer socket",
      })
    );

    tvSocket.send(JSON.stringify(request));
  }
}

function connectPointerSocket(socketPath) {
  // socketPath comes as: "wss://192.168.1.2:3000/..." - just replace wss with ws
  const wsUrl = socketPath.replace("wss://", "ws://");

  rn_bridge.channel.send(
    JSON.stringify({
      type: "log",
      message: `Connecting pointer socket to ${wsUrl}`,
    })
  );

  try {
    pointerSocket = new WebSocket(wsUrl);

    pointerSocket.on("open", () => {
      rn_bridge.channel.send(
        JSON.stringify({
          type: "log",
          message: "Pointer socket connected",
        })
      );
    });

    pointerSocket.on("error", (error) => {
      rn_bridge.channel.send(
        JSON.stringify({
          type: "log",
          message: `Pointer socket error: ${error.message}`,
        })
      );
    });

    pointerSocket.on("close", () => {
      rn_bridge.channel.send(
        JSON.stringify({
          type: "log",
          message: "Pointer socket closed",
        })
      );
      pointerSocket = null;
    });
  } catch (error) {
    rn_bridge.channel.send(
      JSON.stringify({
        type: "error",
        message: `Failed to connect pointer socket: ${error.message}`,
      })
    );
  }
}

function sendToPointerSocket(message) {
  if (!pointerSocket || pointerSocket.readyState !== WebSocket.OPEN) {
    // Don't spam logs for move commands
    if (message.type !== "move") {
      rn_bridge.channel.send(
        JSON.stringify({
          type: "log",
          message: "Pointer socket not ready, requesting...",
        })
      );

      // Request pointer socket if not connected
      requestPointerSocket();
    }
    return;
  }

  let command;

  if (message.type === "button") {
    command = `type:button\nname:${message.name}\n\n`;
  } else if (message.type === "move") {
    // Validate dx and dy are numbers
    const dx = Number(message.dx) || 0;
    const dy = Number(message.dy) || 0;
    command = `type:move\ndx:${dx}\ndy:${dy}\n\n`;
  } else if (message.type === "click") {
    command = `type:click\n\n`;
  } else if (message.type === "scroll") {
    const dx = Number(message.dx) || 0;
    const dy = Number(message.dy) || 0;
    command = `type:scroll\ndx:${dx}\ndy:${dy}\n\n`;
  }

  if (command && pointerSocket) {
    // Only log button presses, not every move
    if (message.type === "button" || message.type === "click") {
      rn_bridge.channel.send(
        JSON.stringify({
          type: "log",
          message: `Sending: ${message.name || message.type}`,
        })
      );
    }
    pointerSocket.send(command);
  }
}

function disconnectFromTV() {
  if (pointerSocket) {
    pointerSocket.close();
    pointerSocket = null;
  }
  if (tvSocket) {
    tvSocket.close();
    tvSocket = null;
  }
}

rn_bridge.channel.send(
  JSON.stringify({
    type: "log",
    message: "Node.js backend started",
  })
);
