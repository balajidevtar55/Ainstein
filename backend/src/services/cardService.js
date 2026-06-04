const { streamSingleCard, parseCardText } = require("./aiService");
const {
  sendCardStart,
  sendCardChunk,
  sendCardDone,
  sendCardError,
  sendAllDone,
} = require("../utils/wsMessages");
const { createCard, createErrorCard } = require("../models/cardModel");

async function generateCards(ws, topic, failMode = false) {
  const TOTAL_CARDS = 3;

  for (let i = 0; i < TOTAL_CARDS; i++) {
    const cardNumber = i + 1;
    sendCardStart(ws, i);

    if (failMode && i === 2) {
      await sleep(800);
      const errCard = createErrorCard(i, "Card 3 failed to generate. The AI ran into an issue mid-stream.");
      sendCardError(ws, i, errCard.errorMessage);
      continue;
    }

    try {
      let rawText = "";

      await streamSingleCard(topic, cardNumber, (chunk) => {
        rawText += chunk;
        sendCardChunk(ws, i, chunk);
      });

      const { title, concept, funFact } = parseCardText(rawText);

      const card = createCard({
        index: i,
        title: title || `Card ${cardNumber}`,
        concept,
        funFact,
        status: "done",
      });
 
      sendCardDone(ws, i, card);
    } catch (err) {
      console.error(`Error generating card ${cardNumber}:`, err.message);
      sendCardError(ws, i, `Failed to generate Card ${cardNumber}. Please retry.`);
    }
  }

  sendAllDone(ws);
}

async function retryCard(ws, topic, cardIndex) {
  const cardNumber = cardIndex + 1;
  sendCardStart(ws, cardIndex);

  try {
    let rawText = "";

    await streamSingleCard(topic, cardNumber, (chunk) => {
      rawText += chunk;
      sendCardChunk(ws, cardIndex, chunk);
    });

    const { title, concept, funFact } = parseCardText(rawText);

    const card = createCard({
      index: cardIndex,
      title: title || `Card ${cardNumber}`,
      concept,
      funFact,
      status: "done",
    });

    sendCardDone(ws, cardIndex, card);
  } catch (err) {
    console.error(`Retry failed for card ${cardNumber}:`, err.message);
    sendCardError(ws, cardIndex, `Retry also failed for Card ${cardNumber}.`);
  }

  sendAllDone(ws);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { generateCards, retryCard };
