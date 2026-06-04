export function parseStreamingText(raw = "") {
  const titleMatch = raw.match(/TITLE:\s*(.+?)(?=\n|CONCEPT:|FUN_FACT:|$)/s);
  const conceptMatch = raw.match(/CONCEPT:\s*(.+?)(?=\n\n|FUN_FACT:|$)/s);
  const funFactMatch = raw.match(/FUN_FACT:\s*(.+?)$/s);

  return {
    title: titleMatch ? titleMatch[1].trim() : "",
    concept: conceptMatch ? conceptMatch[1].trim() : "",
    funFact: funFactMatch ? funFactMatch[1].trim() : "",
  };
}
