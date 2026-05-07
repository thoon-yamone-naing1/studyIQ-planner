/*
private String username;
    private int totalPoints;
    private int totalTasksCompleted;
    private int totalStarsCollected;
    
    // Logical helper fields for the React UI
    private boolean canUnlockGame2; // totalTasksCompleted >= 3 && totalPoints >= 60
    private boolean canUnlockGame3; // totalTasksCompleted >= 5 && totalPoints >= 100

*/

export interface UserStatusDto
{
    username: string;
    totalPoints: number;
    totalTasksCompleted: number;
    totalStarsCollected: number;
    canUnlockGame2: boolean;
    canUnlockGame3: boolean;
    canUnlockGame4: boolean;
    canUnlockGame5: boolean;
    canUnlockGame6: boolean;
    canUnlockGame7: boolean;
}