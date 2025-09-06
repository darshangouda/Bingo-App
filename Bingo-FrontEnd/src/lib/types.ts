// src/lib/types.ts
export type BingoEvent =
  | { event: "GROUP_CREATED"; groupId: string; size: number; playerName: string }
  | { event: "PLAYER_JOINED"; playerName: string }
  | {
      event: "CALL_NUMBER";
      player: string;       // who called the number
      number: number;       // which number
      bingo: boolean;       // true if bingo happened
      nextPlayerId: string; // who’s next
    }
  | { event: "WIN"; player: string };
