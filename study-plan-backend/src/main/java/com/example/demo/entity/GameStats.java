package com.example.demo.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "game_stats")
public class GameStats 
{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Distinguishes the game: "CATCHING", "STROOP", "REACTION", "SUDOKU"
    @Column(nullable = false)
    private String gameType;

    // Points earned in this specific session
    private int pointsEarned;

    // How many 'Stars' (Milestones) they hit in this session
    private int starsEarned;

    // Optional: Level reached (helpful for games like Sudoku or Memory)
    private int levelReached;

    @Column(name = "completion_timestamp")
    private LocalDateTime playedAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    public GameStats(String gameType, int pointsEarned, int starsEarned, User user) 
    {
        this.gameType = gameType;
        this.pointsEarned = pointsEarned;
        this.starsEarned = starsEarned;
        this.user = user;
    }
}