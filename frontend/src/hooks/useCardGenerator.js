import { useState, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { useWebSocket } from "./useWebSocket";

const TOTAL_CARDS = 3;

function emptyCards() {
  return Array.from({ length: TOTAL_CARDS }, (_, i) => ({
    index: i,
    status: "pending",
    title: "",
    concept: "",
    funFact: "",
    rawStream: "",
    errorMessage: "",
  }));
}

export function useCardGenerator() {
  const [cards, setCards] = useState(emptyCards());
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [topic, setTopic] = useState("");
  const [failMode, setFailMode] = useState(false);
  const [wsStatus, setWsStatus] = useState("disconnected");

  const { connect, send, wsRef } = useWebSocket();

  const topicRef = useRef(topic);
  topicRef.current = topic;

  const updateCard = useCallback((index, patch) => {
    setCards((prev) =>
      prev.map((c) => (c.index === index ? { ...c, ...patch } : c))
    );
  }, []);

  const handleMessage = useCallback(
    (data) => {
      switch (data.type) {
        case "card_start": {
          updateCard(data.index, { status: "streaming", rawStream: "" });
          break;
        }

        case "card_chunk": {
          setCards((prev) =>
            prev.map((c) =>
              c.index === data.index
                ? { ...c, rawStream: (c.rawStream || "") + data.partial }
                : c
            )
          );
          break;
        }

        case "card_done": {
          const { title, concept, funFact } = data.card;
          updateCard(data.index, { status: "done", title, concept, funFact });

          const doneCount = data.index + 1;
          if (doneCount < TOTAL_CARDS) {
            toast.success(`Progress: ${doneCount} / ${TOTAL_CARDS} Cards Generated`, {
              icon: "📚",
              style: {
                background: "#111118",
                color: "#e8e8f0",
                border: "1px solid #2e2e44",
                fontFamily: "'DM Sans', sans-serif",
              },
            });
          }
          break;
        }

        case "card_error": {
          updateCard(data.index, {
            status: "error",
            errorMessage: data.message,
          });
          toast.error(`Card ${data.index + 1} failed`, {
            icon: "⚠️",
            style: {
              background: "#111118",
              color: "#ff4d6d",
              border: "1px solid #ff4d6d44",
              fontFamily: "'DM Sans', sans-serif",
            },
          });
          break;
        }

        case "all_done": {
          setIsGenerating(false);
          setIsComplete(true);
          toast.success("All cards ready!", {
            icon: "🎉",
            style: {
              background: "#111118",
              color: "#43e97b",
              border: "1px solid #43e97b44",
              fontFamily: "'DM Sans', sans-serif",
            },
          });
          break;
        }

        case "fatal_error": {
          setIsGenerating(false);
          toast.error(data.message || "A fatal error occurred.");
          break;
        }

        default:
          break;
      }
    },
    [updateCard]
  );

  const generate = useCallback(
    (topicValue, fail) => {
      if (!topicValue.trim()) return;

      setCards(emptyCards());
      setIsComplete(false);
      setIsGenerating(true);
      setWsStatus("connecting");

      connect({
        onOpen: () => {
  setWsStatus("connected");

  wsRef.current?.send(
    JSON.stringify({
      action: "generate",
      topic: topicValue.trim(),
      failMode: fail,
    })
  );
},
        onMessage: handleMessage,
        onClose: () => setWsStatus("disconnected"),
        onError: () => {
          setWsStatus("disconnected");
          setIsGenerating(false);
          toast.error("WebSocket connection failed. Is the backend running?");
        },
      });
    },
    [connect, send, handleMessage]
  );

  const retry = useCallback(
    (cardIndex) => {
      if (!topicRef.current.trim()) return;

      updateCard(cardIndex, {
        status: "streaming",
        rawStream: "",
        errorMessage: "",
        title: "",
        concept: "",
        funFact: "",
      });

      setIsGenerating(true);
      setIsComplete(false);

      const ws = wsRef.current;
      const isOpen = ws && ws.readyState === WebSocket.OPEN;

      if (isOpen) {
        send({ action: "retry", topic: topicRef.current.trim(), cardIndex });
      } else {
        setWsStatus("connecting");
        connect({
          onOpen: () => {
            setWsStatus("connected");
            send({ action: "retry", topic: topicRef.current.trim(), cardIndex });
          },
          onMessage: handleMessage,
          onClose: () => setWsStatus("disconnected"),
          onError: () => {
            setWsStatus("disconnected");
            setIsGenerating(false);
            toast.error("Reconnection failed. Please try again.");
          },
        });
      }
    },
    [connect, send, handleMessage, updateCard, wsRef]
  );

  return {
    cards,
    isGenerating,
    isComplete,
    topic,
    setTopic,
    failMode,
    setFailMode,
    wsStatus,
    generate,
    retry,
  };
}
