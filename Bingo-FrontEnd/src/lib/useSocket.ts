// src/lib/useSocket.ts
import { useEffect, useState } from "react";
import { Client, IMessage } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import type { BingoEvent } from "./types";

export function useSocket(groupId: string) {
  const [messages, setMessages] = useState<BingoEvent[]>([]);
  const [stompClient, setStompClient] = useState<Client | null>(null);

  useEffect(() => {
    if (!groupId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      reconnectDelay: 5000,
      debug: (str) => console.log(str),
      onConnect: () => {
        console.log("Connected to WebSocket");

        // Subscribe to this group only
        client.subscribe(`/topic/updates/${groupId}`, (msg: IMessage) => {
          const ev = JSON.parse(msg.body) as BingoEvent;
          console.log("Received event", ev);
          setMessages((prev) => [...prev, ev]);
        });
      },
    });

    client.activate();
    setStompClient(client);

    return () => {
      client.deactivate();
    };
  }, [groupId]);

  return { messages, stompClient };
}


// import { useEffect, useState } from "react";
// import { Client, IMessage } from "@stomp/stompjs";
// import SockJS from "sockjs-client";
// import type { BingoEvent } from "./types";

// export function useSocket() {
//   const [messages, setMessages] = useState<BingoEvent[]>([]);
//   const [stompClient, setStompClient] = useState<Client | null>(null);

//   useEffect(() => {
//     const client = new Client({
//       webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
//       reconnectDelay: 5000, // auto-reconnect every 5s
//       debug: (str) => console.log(str),
//       onConnect: () => {
//         console.log("Connected to WebSocket");
//         client.subscribe("/topic/updates", (msg: IMessage) => {
//           const ev = JSON.parse(msg.body) as BingoEvent;
//           console.log("Messages"+messages);
//           setMessages((prev) => [...prev, ev]);
//         });

//       },
//     });

//     client.activate();
//     setStompClient(client);

//     return () => {
//       client.deactivate();
//     };
//   }, []);

//   return { messages, stompClient };
// }
