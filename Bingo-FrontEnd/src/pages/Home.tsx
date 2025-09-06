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
  await createGroup(groupId, player, size);
  navigate(`/lobby/${groupId}?player=${player}`);
};


  const handleJoin = async () => {
    await joinGroup(groupId, player);
    navigate(`/lobby/${groupId}?player=${player}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-5xl w-full bg-white shadow-lg rounded-2xl p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Group */}
        <div className="border-r pr-6">
          <h2 className="text-2xl font-bold mb-4 text-blue-600">Create Group</h2>
          <div className="flex flex-col space-y-3">
            <input
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              placeholder="Group ID"
              className="p-2 border rounded-md"
            />
            <input
              value={player}
              onChange={(e) => setPlayer(e.target.value)}
              placeholder="Host name"
              className="p-2 border rounded-md"
            />
            <input
              type="number"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              placeholder="Board size"
              className="p-2 border rounded-md"
            />
            <button
              onClick={handleCreate}
              className="bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md"
            >
              Create Group
            </button>
          </div>
        </div>

        {/* Join Group */}
        <div className="pl-6">
          <h2 className="text-2xl font-bold mb-4 text-green-600">Join Group</h2>
          <div className="flex flex-col space-y-3">
            <input
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              placeholder="Group ID"
              className="p-2 border rounded-md"
            />
            <input
              value={player}
              onChange={(e) => setPlayer(e.target.value)}
              placeholder="Player name"
              className="p-2 border rounded-md"
            />
            <button
              onClick={handleJoin}
              className="bg-green-500 hover:bg-green-600 text-white py-2 rounded-md"
            >
              Join Group
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
