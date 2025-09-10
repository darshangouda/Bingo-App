// src/main/java/com/bingo/app/dto/GameDto.java
package com.bingo.app.dto;

import com.bingo.app.model.Game;
import com.bingo.app.model.Player;

import java.util.List;
import java.util.Set;

public class GameDto {
    public String groupId;
    public int size;
    public List<Player> players;
    public Set<Integer> calledNumbers;
    public boolean started;
    public boolean finished;
    public Player currentPlayer;

    public static GameDto from(Game game) {
        GameDto dto = new GameDto();
        dto.groupId = game.getGroupId();
        dto.size = game.getSize();
        dto.players = game.getPlayers();
        dto.calledNumbers = game.getCalledNumbers();
        dto.started = game.isStarted();
        dto.finished = game.isFinished();
        dto.currentPlayer = game.getCurrentPlayer();
        return dto;
    }
}


