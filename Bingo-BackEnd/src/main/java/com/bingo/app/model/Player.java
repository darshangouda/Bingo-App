package com.bingo.app.model;

import java.util.Random;
import java.util.*;

public class Player {
    private String id;
    private String name;
    private int[][] board;

    public Player() {}

    public Player(String name, int size) {
        this.id = UUID.randomUUID().toString();
        this.name = name;
        this.board = generateBoard(size);
    }


    public String getId() { return id; }
    public String getName() { return name; }
    public int[][] getBoard() { return board; }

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
}
