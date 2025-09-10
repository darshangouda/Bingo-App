// src/pages/Game.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useSocket } from "../lib/useSocket";
import { callNumber, fetchState } from "../lib/api";
import type { GameDto, BingoEvent } from "../lib/types";

export default function Game() {
  const { groupId } = useParams<{ groupId: string }>();
  const [search] = useSearchParams();
  const playerName = search.get("player") ?? "Unknown";
  const myId = localStorage.getItem(`bingo:${groupId}:playerId`) ?? "";
  const { messages } = useSocket(groupId);
  const [game, setGame] = useState<GameDto | null>(null);
  const [justBingo, setJustBingo] = useState<string | null>(null);

  // initial load or refresh -> pull state
  useEffect(() => {
    if (!groupId) return;
    fetchState(groupId).then(setGame).catch(console.error);
  }, [groupId]);

  // handle incoming events
  useEffect(() => {
    const last = messages[messages.length - 1] as BingoEvent | undefined;
    if (!last) return;

    if (last.event === "CALL_NUMBER") {
      setGame(last.game);
      if (last.bingo) setJustBingo(last.player);
    } else if (last.event === "GROUP_CREATED" || last.event === "PLAYER_JOINED" || last.event === "WIN") {
      setGame(last.game);
      if (last.event === "WIN") setJustBingo(last.player);
    }
  }, [messages]);

  const myBoard = useMemo(() => {
    if (!game) return null;
    return game.players.find((p) => p.id === myId)?.board ?? null;
  }, [game, myId]);

  const isMyTurn = useMemo(() => {
    return !!game?.currentPlayer && game.currentPlayer.id === myId;
  }, [game, myId]);

  const called = useMemo(() => new Set(game?.calledNumbers ?? []), [game]);

  const handleCellClick = async (num: number) => {
    if (!groupId || !game) return;
    if (!isMyTurn) {
      alert("Wait for your turn!");
      return;
    }
    if (called.has(num)) return; // already called
    try {
      await callNumber(groupId, num, myId);
      // server will broadcast CALL_NUMBER with updated game — state updates via socket
    } catch (e: any) {
      alert(e?.message ?? "Failed to call number");
    }
  };

  if (!game || !myBoard) {
    return <div style={{ padding: 24 }}>Loading game…</div>;
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Game Room: {game.groupId}</h2>
      <div style={{ marginBottom: 12 }}>
        <strong>You:</strong> {playerName} ({isMyTurn ? "Your turn" : `Waiting for ${game.currentPlayer?.name}`})
      </div>

      {/* Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${game.size}, 60px)`,
          gap: 8,
          marginTop: 12,
          marginBottom: 16,
        }}
      >
        {myBoard.flat().map((num) => {
          const marked = called.has(num);
          return (
            <button
              key={num}
              onClick={() => handleCellClick(num)}
              disabled={!isMyTurn || marked}
              style={{
                width: 60,
                height: 60,
                borderRadius: 8,
                border: "1px solid #999",
                cursor: !isMyTurn || marked ? "not-allowed" : "pointer",
                background: marked ? "#6ee7b7" : "#f3f4f6",
                fontWeight: "bold",
              }}
              title={!isMyTurn ? "Not your turn" : marked ? "Already called" : "Call this number"}
            >
              {num}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 8 }}>
        <strong>Current player:</strong> {game.currentPlayer?.name}
      </div>
      <div style={{ marginTop: 8 }}>
        <strong>Called numbers:</strong> {Array.from(called).sort((a, b) => a - b).join(", ") || "None"}
      </div>

      {/* Bingo popup */}
      {justBingo && (
        <div
          style={{
            marginTop: 16,
            padding: 12,
            background: "#fde68a",
            border: "1px solid #f59e0b",
            borderRadius: 8,
            maxWidth: 400,
          }}
          onAnimationEnd={() => setJustBingo(null)}
        >
          🎉 BINGO! {justBingo} just completed a line!
        </div>
      )}
    </div>
  );
}
