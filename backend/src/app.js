require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");

const { initWebSocketServer } = require("./services/websocketService");
const cardRoutes = require("./routes/cardRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: "*" }));
app.use(express.json());
app.use("/api", cardRoutes);

const server = http.createServer(app);

initWebSocketServer(server);

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket accepting connections on ws://localhost:${PORT}`);
});
