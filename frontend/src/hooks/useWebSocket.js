import { useRef, useCallback } from "react";

const WS_URL = "ws://localhost:4000";

export function useWebSocket() {
  const wsRef = useRef(null);

  const connect = useCallback((handlers = {}) => {


    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      handlers.onOpen?.();
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handlers.onMessage?.(data);
      } catch {
        console.warn("Could not parse WebSocket message:", event.data);
      }
    };

     ws.onclose = (event) => {
  wsRef.current = null;
  handlers.onClose?.(event);
};

    ws.onerror = (event) => {
      console.error("WebSocket error:", event);
      handlers.onError?.(event);
    };
    

    return ws;
  }, []);

  const send = useCallback((payload) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn("WebSocket not open — cannot send message");
      return;
    }
   
    ws.send(JSON.stringify(payload));
  }, []);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  return { connect, send, disconnect, wsRef };
}
