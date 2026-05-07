/*
private Long id;
    private String gameType;
    private int pointsEarned;
    private int starsEarned;
    private int levelReached;
    private LocalDateTime playedAt;
    private Long userId; 
*/

export interface GameStatsDto
{
    id: number;
    gameType: string;
    pointsEarned: number;
    starsEarned: number;
    levelReached: number;
    playedAt: string;
    userId: number;
}