package com.bingo.app.model;

import java.util.*;

public class Game {
    public String groupId;
    public int size;
    public int[][] board;
    public List<Player> players = new ArrayList<>();
    public Set<Integer> calledNumbers = new HashSet<>();
    public int currentTurnIndex = 0;
    public boolean started = false;
    public boolean finished = false;

    public Game(String groupId, int size, Player host) {
        this.groupId = groupId;
        this.size = size;
        this.board = generateBoard(size);
        this.players.add(host);
        this.started = true;
    }

    private int[][] generateBoard(int n) {
        int[] nums = new int[n * n];
        for (int i = 0; i < n * n; i++) nums[i] = i + 1;
        Random rand = new Random();
        for (int i = nums.length - 1; i > 0; i--) {
            int j = rand.nextInt(i + 1);
            int tmp = nums[i]; nums[i] = nums[j]; nums[j] = tmp;
        }
        int[][] b = new int[n][n];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                b[r][c] = nums[r * n + c];
            }
        }
        return b;
    }

    public Player currentPlayer() {
        return players.get(currentTurnIndex);
    }

    public void nextTurn() {
        currentTurnIndex = (currentTurnIndex + 1) % players.size();
    }
    public Player nextTurnAndGet() {
        nextTurn(); // move to next player
        return currentPlayer(); // return the player whose turn is now
    }


    public boolean checkBingo() {
        // rows
        for (int r = 0; r < size; r++) {
            boolean rowComplete = true;
            for (int c = 0; c < size; c++) {
                if (!calledNumbers.contains(board[r][c])) rowComplete = false;
            }
            if (rowComplete) return true;
        }

        // columns
        for (int c = 0; c < size; c++) {
            boolean colComplete = true;
            for (int r = 0; r < size; r++) {
                if (!calledNumbers.contains(board[r][c])) colComplete = false;
            }
            if (colComplete) return true;
        }

        // diagonals
        boolean diag1 = true, diag2 = true;
        for (int i = 0; i < size; i++) {
            if (!calledNumbers.contains(board[i][i])) diag1 = false;
            if (!calledNumbers.contains(board[i][size - 1 - i])) diag2 = false;
        }
        return diag1 || diag2;
    }
}

