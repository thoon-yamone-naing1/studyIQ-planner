package com.example.demo.dto;

import lombok.Data;

@Data
public class UserStatusDto
{
    private String username;
    private int totalPoints;
    private int totalTasksCompleted;
    private int totalStarsCollected;
    
    // Logical helper fields for the React UI
    private boolean canUnlockGame2; // totalTasksCompleted >= 2 && totalPoints >= 100
    private boolean canUnlockGame3; // totalTasksCompleted >= 3 && totalPoints >= 200
    private boolean canUnlockGame4; // totalTasksCompleted >= 4 && totalPoints >= 300
    private boolean canUnlockGame5; // totalTasksCompleted >= 5 && totalPoints >= 400
    private boolean canUnlockGame6; // totalTasksCompleted >= 6 && totalPoints >= 500
    private boolean canUnlockGame7; // totalTasksCompleted >= 7 && totalPoints >= 600
  
    
}