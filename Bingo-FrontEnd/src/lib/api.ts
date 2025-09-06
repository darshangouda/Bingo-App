// src/lib/api.ts
const BASE = "http://localhost:8080/api/game";

export async function createGroup(groupId: string, playerName: string, size: number) {
  await fetch(`${BASE}/create?groupId=${groupId}&playerName=${playerName}&size=${size}`, { method: "POST" });
}

export async function joinGroup(groupId: string, playerName: string) {
  await fetch(`${BASE}/join?groupId=${groupId}&playerName=${playerName}`, {
    method: "POST",
  });
}
export async function callNumber(groupId: string, number: number, playerName: string) {
  await fetch(`${BASE}/call?groupId=${groupId}&number=${number}&playerName=${playerName}`, {
    method: "POST",
  });
}
