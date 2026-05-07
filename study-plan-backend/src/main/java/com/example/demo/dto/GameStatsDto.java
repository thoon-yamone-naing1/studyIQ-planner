package com.example.demo.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class GameStatsDto
{
    private Long id;
    private String gameType;
    private int pointsEarned;
    private int starsEarned;
    private int levelReached;
    private LocalDateTime playedAt;
    
    // We only send the ID of the user, not the whole User object.
    // This keeps the JSON "lightweight."
    private Long userId; 
}