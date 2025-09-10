// src/pages/Lobby.tsx
import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useSocket } from "../lib/useSocket";
import { fetchState } from "../lib/api";
import type { GameDto, BingoEvent } from "../lib/types";

export default function Lobby() {
  const { groupId } = useParams();
  const [search] = useSearchParams();
  const player = search.get("player") ?? "Unknown";
  const { messages } = useSocket(groupId);
  const [game, setGame] = useState<GameDto | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!groupId) return;
    fetchState(groupId).then(setGame).catch(console.error);
  }, [groupId]);

  useEffect(() => {
    const last = messages[messages.length - 1] as BingoEvent | undefined;
    if (!last) return;
    if ("game" in last) setGame(last.game);
  }, [messages]);

  return (
    <div style={{ padding: 24 }}>
      <h2>Lobby: {groupId}</h2>
      <h3>Player: {player}</h3>
      <div>
        <h4>Players</h4>
        <ul>
          {game?.players.map((p) => (
            <li key={p.id}>{p.name}</li>
          )) ?? <li>Loading…</li>}
        </ul>
      </div>
      <button onClick={() => navigate(`/game/${groupId}?player=${encodeURIComponent(player)}`)}>
        Enter Game
      </button>
    </div>
  );
}
