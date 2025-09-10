// src/main/java/com/bingo/app/controller/GameController.java
package com.bingo.app.controller;

import com.bingo.app.dto.GameDto;
import com.bingo.app.model.Game;
import com.bingo.app.model.Player;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = "http://localhost:5173")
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
        if (games.containsKey(groupId)) {
            return ResponseEntity.badRequest().body("Group already exists");
        }
        Player host = new Player(playerName, size); // host gets a board sized N
        Game game = new Game(groupId, size, host);
        games.put(groupId, game);

        wsTemplate.convertAndSend("/topic/updates/" + groupId,
                Map.of("event", "GROUP_CREATED", "game", GameDto.from(game)));

        return ResponseEntity.ok(host.getId()); // return host playerId
    }

    @PostMapping("/join")
    public ResponseEntity<String> joinGroup(@RequestParam String groupId,
                                            @RequestParam String playerName) {
        Game game = games.get(groupId);
        if (game == null) return ResponseEntity.badRequest().body("Group not found");

        Player p = new Player(playerName, game.getSize()); // new player also gets board sized N
        game.getPlayers().add(p);

        wsTemplate.convertAndSend("/topic/updates/" + groupId,
                Map.of("event", "PLAYER_JOINED", "game", GameDto.from(game)));

        return ResponseEntity.ok(p.getId()); // return joined player's id
    }

    @PostMapping("/call")
    public ResponseEntity<?> callNumber(@RequestParam String groupId,
                                        @RequestParam String playerId,
                                        @RequestParam int number) {
        Game game = games.get(groupId);
        if (game == null) return ResponseEntity.badRequest().body("Group not found");

        Player current = game.getCurrentPlayer();
        if (current == null || !current.getId().equals(playerId)) {
            return ResponseEntity.badRequest().body("Not your turn");
        }

        // keep within 1..N*N
        int max = game.getSize() * game.getSize();
        if (number < 1 || number > max) {
            return ResponseEntity.badRequest().body("Invalid number");
        }

        // ignore duplicates
        if (!game.getCalledNumbers().contains(number)) {
            game.getCalledNumbers().add(number);
        }

        boolean bingo = game.checkBingo(current);
        Player next = game.nextTurnAndGet();

        wsTemplate.convertAndSend("/topic/updates/" + groupId, Map.of(
                "event", "CALL_NUMBER",
                "player", current.getName(),
                "number", number,
                "bingo", bingo,
                "nextPlayerId", next.getId(),
                "game", GameDto.from(game)
        ));

        if (bingo) {
            wsTemplate.convertAndSend("/topic/updates/" + groupId, Map.of(
                    "event", "WIN",
                    "player", current.getName(),
                    "game", GameDto.from(game)
            ));
        }

        return ResponseEntity.ok().build();
    }

    /** For late joiners or page refresh */
    @GetMapping("/state")
    public ResponseEntity<?> state(@RequestParam String groupId) {
        Game game = games.get(groupId);
        if (game == null) return ResponseEntity.badRequest().body("Group not found");
        return ResponseEntity.ok(GameDto.from(game));
    }
}
