function send(ws, payload) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function sendCardStart(ws, index) {
  send(ws, { type: "card_start", index });
}

function sendCardChunk(ws, index, partial) {
  send(ws, { type: "card_chunk", index, partial });
}

function sendCardDone(ws, index, card) {
  send(ws, { type: "card_done", index, card });
}

function sendCardError(ws, index, message) {
  send(ws, { type: "card_error", index, message });
}

function sendAllDone(ws) {
  send(ws, { type: "all_done" });
}

function sendFatalError(ws, message) {
  send(ws, { type: "fatal_error", message });
}

module.exports = {
  sendCardStart,
  sendCardChunk,
  sendCardDone,
  sendCardError,
  sendAllDone,
  sendFatalError,
};
