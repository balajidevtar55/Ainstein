const { WebSocketServer } = require("ws");
const { handleMessage } = require("../controllers/cardController");

function initWebSocketServer(server) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    console.log("Client connected via WebSocket");

    ws.on("message", async (raw) => {
      let message;
      try {
        message = JSON.parse(raw.toString());
      } catch {
        console.warn("Received non-JSON message, ignoring.");
        return;
      }

      await handleMessage(ws, message);
    });

    ws.on("close", () => {
      console.log("Client disconnected");
    });

    ws.on("error", (err) => {
      console.error("WebSocket error:", err.message);
    });
  });

  console.log("WebSocket server initialized");
}

module.exports = { initWebSocketServer };
