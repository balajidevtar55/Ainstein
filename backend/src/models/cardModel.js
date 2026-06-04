function createCard({ index, title = "", concept = "", funFact = "", status = "pending" }) {
  return {
    index,
    title,
    concept,
    funFact,
    status,
  };
}

function createErrorCard(index, message) {
  return createCard({
    index,
    status: "error",
    title: `Card ${index + 1}`,
    concept: "",
    funFact: "",
    errorMessage: message || "Something went wrong while generating this card.",
  });
}

module.exports = { createCard, createErrorCard };
