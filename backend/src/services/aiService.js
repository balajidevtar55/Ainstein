const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function buildPrompt(topic, cardNumber) {
  return `You are an educational content writer. Generate learning card #${cardNumber} of 3 about the topic: "${topic}".

Return your response in this EXACT format with these exact labels:
TITLE: <a short engaging card title>
CONCEPT: <2-3 sentences explaining a key concept>
FUN_FACT: <one surprising and memorable fun fact>

Be concise, accurate, and engaging. Do not add anything else outside this format.`;
}

async function streamSingleCard(topic, cardNumber, onChunk) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const prompt = buildPrompt(topic, cardNumber);

  const result = await model.generateContentStream(prompt);

  let fullText = "";

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) {
      fullText += text;
      onChunk(text);
    }
  }

  return fullText;
}

function parseCardText(rawText) {
  const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);

  let title = "";
  let concept = "";
  let funFact = "";

  for (const line of lines) {
    if (line.startsWith("TITLE:")) {
      title = line.replace("TITLE:", "").trim();
    } else if (line.startsWith("CONCEPT:")) {
      concept = line.replace("CONCEPT:", "").trim();
    } else if (line.startsWith("FUN_FACT:")) {
      funFact = line.replace("FUN_FACT:", "").trim();
    } else {
      if (funFact) funFact += " " + line;
      else if (concept) concept += " " + line;
      else if (title) title += " " + line;
    }
  }

  return { title, concept, funFact };
}



module.exports = { streamSingleCard, parseCardText };
