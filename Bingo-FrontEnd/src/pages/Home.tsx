// src/pages/Home.tsx
import React, { useState } from "react";
import { createGroup, joinGroup } from "../lib/api";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [groupId, setGroupId] = useState("room1");
  const [player, setPlayer] = useState("Player1");
  const [size, setSize] = useState(5);
  const navigate = useNavigate();

  const handleCreate = async () => {
    const playerId = await createGroup(groupId, player, size);
    localStorage.setItem(`bingo:${groupId}:playerId`, playerId);
    localStorage.setItem(`bingo:${groupId}:playerName`, player);
    navigate(`/lobby/${groupId}?player=${encodeURIComponent(player)}`);
  };

  const handleJoin = async () => {
    const playerId = await joinGroup(groupId, player);
    localStorage.setItem(`bingo:${groupId}:playerId`, playerId);
    localStorage.setItem(`bingo:${groupId}:playerName`, player);
    navigate(`/lobby/${groupId}?player=${encodeURIComponent(player)}`);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, padding: 24 }}>
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
        <h2>Create Group</h2>
        <input value={groupId} onChange={(e) => setGroupId(e.target.value)} placeholder="Group ID" />
        <input value={player} onChange={(e) => setPlayer(e.target.value)} placeholder="Host name" />
        <input type="number" value={size} onChange={(e) => setSize(Number(e.target.value))} />
        <button onClick={handleCreate}>Create</button>
      </div>
      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
        <h2>Join Group</h2>
        <input value={groupId} onChange={(e) => setGroupId(e.target.value)} placeholder="Group ID" />
        <input value={player} onChange={(e) => setPlayer(e.target.value)} placeholder="Player name" />
        <button onClick={handleJoin}>Join</button>
      </div>
    </div>
  );
}
