// src/lib/useSocket.ts
import { useEffect, useState } from "react";
import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import type { BingoEvent } from "./types";

export function useSocket(groupId?: string) {
  const [messages, setMessages] = useState<BingoEvent[]>([]);
  const [stompClient, setStompClient] = useState<Client | null>(null);

  useEffect(() => {
    if (!groupId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      reconnectDelay: 5000, // auto-reconnect every 5s
      debug: (str) => console.log(str),
      onConnect: () => {
        console.log("✅ Connected to WebSocket for group:", groupId);

        client.subscribe(`/topic/updates/${groupId}`, (msg: IMessage) => {
          try {
            const ev = JSON.parse(msg.body) as BingoEvent;
            console.log("📩 Incoming:", ev);
            setMessages((prev) => [...prev, ev]);
          } catch (e) {
            console.error("❌ Failed to parse message:", e, msg.body);
          }
        });
      },
    });

    client.activate();
    setStompClient(client);

    // cleanup (sync!)
    return () => {
      console.log("🔌 Disconnecting WebSocket for group:", groupId);
      client.deactivate(); // don’t return Promise
    };
  }, [groupId]);

  return { messages, stompClient };
}
