import React from "react";
import { Wifi, WifiOff, Loader } from "lucide-react";
import "./WSStatusBar.css";

export function WSStatusBar({ status }) {
  const config = {
    disconnected: {
      icon: <WifiOff size={13} />,
      label: "WebSocket: Disconnected",
      cls: "ws--off",
    },
    connecting: {
      icon: <Loader size={13} className="rotate" />,
      label: "WebSocket: Connecting...",
      cls: "ws--connecting",
    },
    connected: {
      icon: <Wifi size={13} />,
      label: "WebSocket: Connected",
      cls: "ws--on",
    },
  };

  const { icon, label, cls } = config[status] || config.disconnected;

  return (
    <div className={`ws-status ${cls}`}>
      {icon}
      <span>{label}</span>
    </div>
  );
}
