// src/lib/api.ts
const BASE = "http://localhost:8080/api/game";

export async function createGroup(groupId: string, playerName: string, size: number) {
  const res = await fetch(`${BASE}/create?groupId=${groupId}&playerName=${playerName}&size=${size}`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.text(); // returns playerId
}

export async function joinGroup(groupId: string, playerName: string) {
  const res = await fetch(`${BASE}/join?groupId=${groupId}&playerName=${playerName}`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
  return res.text(); // returns playerId
}

export async function callNumber(groupId: string, number: number, playerId: string) {
  const res = await fetch(`${BASE}/call?groupId=${groupId}&playerId=${playerId}&number=${number}`, { method: "POST" });
  if (!res.ok) throw new Error(await res.text());
}

export async function fetchState(groupId: string) {
  const res = await fetch(`${BASE}/state?groupId=${groupId}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
