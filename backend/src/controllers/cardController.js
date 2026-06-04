const { generateCards, retryCard } = require("../services/cardService");
const { sendFatalError } = require("../utils/wsMessages");

async function handleMessage(ws, message) {
  const { action, topic, failMode, cardIndex } = message;

  if (!action) {
    sendFatalError(ws, "Missing action in message.");
    return;
  }

  if (action === "generate") {
    if (!topic || typeof topic !== "string" || topic.trim() === "") {
      sendFatalError(ws, "Please provide a valid topic to generate cards for.");
      return;
    }

    console.log(`Generating cards | topic="${topic}" | failMode=${failMode}`);
    await generateCards(ws, topic.trim(), !!failMode);
    return;
  }

  if (action === "retry") {
    if (typeof cardIndex !== "number") {
      sendFatalError(ws, "Missing cardIndex for retry action.");
      return;
    }

    console.log(`Retrying card ${cardIndex} | topic="${topic}"`);
    await retryCard(ws, topic.trim(), cardIndex);
    return;
  }

  sendFatalError(ws, `Unknown action: "${action}"`);
}

module.exports = { handleMessage };
