// src/lib/bingo.ts
export function generateNumbers(n: number): number[] { return Array.from({ length: n * n }, (_, i) => i + 1) }
export function shuffle<T>(a: T[]): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
export function makeBoard(n: number): number[] { return shuffle(generateNumbers(n)) }
export function linesCompleted(board: number[], marks: Set<number>, n: number): number {
let lines = 0
// rows
for (let r = 0; r < n; r++) { if (Array.from({ length: n }).every((_, c) => marks.has(board[r * n + c]))) lines++ }
// cols
for (let c = 0; c < n; c++) { if (Array.from({ length: n }).every((_, r) => marks.has(board[r * n + c]))) lines++ }
// diagonals
if (Array.from({ length: n }).every((_, i) => marks.has(board[i * n + i]))) lines++
if (Array.from({ length: n }).every((_, i) => marks.has(board[i * n + (n - 1 - i)]))) lines++
return lines
}