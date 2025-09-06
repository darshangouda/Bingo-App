// src/pages/Game.tsx
import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useSocket } from "../lib/useSocket";
import { callNumber } from "../lib/api";

export default function Game() {
  const [search] = useSearchParams();
  const player = search.get("player") ?? "Unknown";
  const { groupId } = useParams<{ groupId: string }>();
  const { messages, stompClient } = useSocket(groupId!);

  const [board, setBoard] = useState<number[][]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [currentTurn, setCurrentTurn] = useState<string | null>(null);
  const [bingo, setBingo] = useState(false);

  // generate a board only once
  useEffect(() => {
    const size = 5;
    const nums = Array.from({ length: size * size }, (_, i) => i + 1);
    const shuffled = nums.sort(() => Math.random() - 0.5);
    const b = Array.from({ length: size }, (_, r) =>
      shuffled.slice(r * size, r * size + size)
    );
    setBoard(b);
  }, []);

  // Listen for updates from backend
  useEffect(() => {
    messages.forEach((m: any) => {
      if (m.event === "CALL_NUMBER") {
        const num = m.number;
        setSelected((prev) => new Set([...prev, num]));

        // Update next turn
        if (m.nextPlayerId) {
          setCurrentTurn(m.nextPlayerId);
        }

        // If bingo triggered
        if (m.bingo) {
          setBingo(true);
        }
      }
    });
  }, [messages]);

  const handleCellClick = async (num: number) => {
  if (!groupId) return;

  // prevent clicking if not this player's turn
  if (currentTurn !== player) {
    alert("Wait for your turn!");
    return;
  }

  // prevent duplicate selection
  if (selected.has(num)) return;

  await callNumber(groupId, num, player); // 👈 pass playerName
};


  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">Game Room: {groupId}</h2>
      <h3 className="text-lg">Player: {player}</h3>
      <p className="text-sm text-gray-600">
        Current Turn:{" "}
        <span className="font-semibold text-blue-600">
          {currentTurn ?? "Waiting..."}
        </span>
      </p>

      {/* Bingo popup */}
      {bingo && (
        <div className="bg-green-500 text-white p-4 rounded-xl shadow-lg text-center text-xl font-bold">
          🎉 BINGO! 🎉
        </div>
      )}

      {/* Board */}
      <div className="grid grid-cols-5 gap-2 w-fit">
        {board.flat().map((num) => (
          <button
            key={num}
            onClick={() => handleCellClick(num)}
            className={`w-16 h-16 flex items-center justify-center border rounded-lg text-lg font-bold transition-colors
              ${
                selected.has(num)
                  ? "bg-green-400 text-white"
                  : "bg-white hover:bg-gray-100"
              }
            `}
          >
            {num}
          </button>
        ))}
      </div>

      {/* Updates log */}
      <h3 className="text-lg font-semibold">Updates</h3>
      <ul className="list-disc pl-6 text-sm text-gray-700">
        {messages.map((m: any, i: number) => (
          <li key={i}>{JSON.stringify(m)}</li>
        ))}
      </ul>
    </div>
  );
}


