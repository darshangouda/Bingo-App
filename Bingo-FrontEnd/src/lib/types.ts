// src/lib/types.ts
export type Player = {
  id: string;
  name: string;
  board: number[][];
};

export type GameDto = {
  groupId: string;
  size: number;
  players: Player[];
  calledNumbers: number[];
  started: boolean;
  finished: boolean;
  currentPlayer: Player | null;
};

export type BingoEvent =
  | { event: "GROUP_CREATED"; game: GameDto }
  | { event: "PLAYER_JOINED"; game: GameDto }
  | {
      event: "CALL_NUMBER";
      player: string;
      number: number;
      bingo: boolean;
      nextPlayerId: string;
      game: GameDto;
    }
  | { event: "WIN"; player: string; game: GameDto };
