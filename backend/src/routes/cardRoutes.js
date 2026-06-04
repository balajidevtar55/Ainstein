const express = require("express");
const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Ainstein backend is running",
    websocket: "ws://localhost:4000",
  });
});

module.exports = router;
