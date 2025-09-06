// src/pages/Lobby.tsx
import React from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useSocket } from "../lib/useSocket";

export default function Lobby() {
  const { groupId } = useParams();
  const [search] = useSearchParams();
  const player = search.get("player") ?? "Unknown";
  const { messages } = useSocket();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-100 via-white to-green-100">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-2">
          Lobby: {groupId}
        </h2>
        <p className="text-center text-gray-600 mb-6">Welcome, {player}!</p>

        {/* Start Game Button */}
        <div className="flex justify-center mb-6">
          <button
            onClick={() => navigate(`/game/${groupId}?player=${player}`)}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition"
          >
            🚀 Start Game
          </button>
        </div>

        {/* Messages */}
        <div className="bg-gray-50 border rounded-lg p-4 max-h-64 overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Live Updates
          </h3>
          <ul className="space-y-2">
            {messages.map((m, i) => (
              <li
                key={i}
                className="bg-white border rounded-md px-3 py-2 shadow-sm text-sm text-gray-700"
              >
                {JSON.stringify(m)}
              </li>
            ))}
          </ul>
          {messages.length === 0 && (
            <p className="text-sm text-gray-400 text-center">
              Waiting for players to join...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
