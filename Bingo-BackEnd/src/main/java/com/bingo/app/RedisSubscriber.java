package com.bingo.app;

import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class RedisSubscriber implements MessageListener {

    private final SimpMessagingTemplate wsTemplate;

    public RedisSubscriber(SimpMessagingTemplate wsTemplate) {
        this.wsTemplate = wsTemplate;
    }

    @Override
    public void onMessage(Message message, byte[] pattern) {
        String body = new String(message.getBody());
        System.out.println("REDIS got auto msg:"+body);
        // Forward to WebSocket clients subscribed to /topic/updates
        wsTemplate.convertAndSend("/topic/updates", body);
    }
}
