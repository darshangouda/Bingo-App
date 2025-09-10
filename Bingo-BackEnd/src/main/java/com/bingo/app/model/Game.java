// src/main/java/com/bingo/app/model/Game.java
package com.bingo.app.model;

import java.util.*;

public class Game {
    private String groupId;
    private int size;
    private List<Player> players = new ArrayList<>();
    private Set<Integer> calledNumbers = new HashSet<>();
    private int currentTurnIndex = 0;
    private boolean started = false;
    private boolean finished = false;

    public Game() {}

    public Game(String groupId, int size, Player host) {
        this.groupId = groupId;
        this.size = size;
        this.players.add(host);
        this.started = true;
    }

    public String getGroupId() { return groupId; }
    public int getSize() { return size; }
    public List<Player> getPlayers() { return players; }
    public Set<Integer> getCalledNumbers() { return calledNumbers; }
    public boolean isStarted() { return started; }
    public boolean isFinished() { return finished; }

    public Player getCurrentPlayer() {
        return players.isEmpty() ? null : players.get(currentTurnIndex % players.size());
    }

    public Player nextTurnAndGet() {
        currentTurnIndex = (currentTurnIndex + 1) % players.size();
        return getCurrentPlayer();
    }

    /** Check bingo for a specific player's board against global calledNumbers */
    public boolean checkBingo(Player p) {
        int[][] board = p.getBoard();
        int n = size;

        // rows
        for (int r = 0; r < n; r++) {
            boolean row = true;
            for (int c = 0; c < n; c++) {
                if (!calledNumbers.contains(board[r][c])) { row = false; break; }
            }
            if (row) return true;
        }
        // columns
        for (int c = 0; c < n; c++) {
            boolean col = true;
            for (int r = 0; r < n; r++) {
                if (!calledNumbers.contains(board[r][c])) { col = false; break; }
            }
            if (col) return true;
        }
        // diagonals
        boolean d1 = true, d2 = true;
        for (int i = 0; i < n; i++) {
            if (!calledNumbers.contains(board[i][i])) d1 = false;
            if (!calledNumbers.contains(board[i][n - 1 - i])) d2 = false;
        }
        return d1 || d2;
    }
}
