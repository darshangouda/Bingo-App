package com.bingo.app;

import com.bingo.app.model.Game;
import com.bingo.app.model.Player;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/game")
public class GameController {

    private final SimpMessagingTemplate wsTemplate;
    private final Map<String, Game> games = new HashMap<>();

    public GameController(SimpMessagingTemplate wsTemplate) {
        this.wsTemplate = wsTemplate;
    }

    @PostMapping("/create")
    public ResponseEntity<String> createGroup(@RequestParam String groupId,
                                              @RequestParam String playerName,
                                              @RequestParam int size) {
        Player host = new Player(UUID.randomUUID().toString(), playerName);
        Game game = new Game(groupId, size, host);
        games.put(groupId, game);

        // notify subscribers
        wsTemplate.convertAndSend("/topic/updates/" + groupId,
                Map.of(
                        "event", "GROUP_CREATED",
                        "groupId", groupId,
                        "playerName", playerName,
                        "size", size
                ));

        return ResponseEntity.ok(host.id);
    }

    @PostMapping("/join")
    public ResponseEntity<String> joinGroup(@RequestParam String groupId,
                                            @RequestParam String playerName) {
        Game game = games.get(groupId);
        if (game == null) return ResponseEntity.badRequest().body("Group not found");

        Player player = new Player(UUID.randomUUID().toString(), playerName);
        game.players.add(player);

        wsTemplate.convertAndSend("/topic/updates/" + groupId,
                Map.of("event", "PLAYER_JOINED", "playerName", playerName));
        games.forEach((k,v)-> System.out.println(k +" -> "+v));
        return ResponseEntity.ok(player.id);
    }

    @PostMapping("/call")
    public ResponseEntity<?> callNumber(@RequestParam String groupId, @RequestParam int number) {
        Game game = games.get(groupId);
        if (game == null) {
            return ResponseEntity.badRequest().body("Group not found");
        }
        if (game.finished) {
            return ResponseEntity.badRequest().body("Game already finished");
        }

        // The player making the move (before advancing turn)
        Player current = game.currentPlayer();

        // Add called number
        game.calledNumbers.add(number);

        // Check bingo
        boolean bingo = game.checkBingo();
        if (bingo) {
            game.finished = true;
        }

        // Move turn to next player
        Player next = game.nextTurnAndGet();

        // Notify all clients via WebSocket
        wsTemplate.convertAndSend("/topic/updates/" + groupId,
                Map.of(
                        "event", "CALL_NUMBER",
                        "player", current.name,   // who called the number
                        "number", number,         // which number
                        "bingo", bingo,           // did this call trigger bingo?
                        "nextPlayerId", next.id   // who plays next
                ));

        return ResponseEntity.ok("Number " + number + " called by " + current.name);
    }

}

