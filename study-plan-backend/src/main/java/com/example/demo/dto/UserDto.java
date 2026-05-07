package com.example.demo.dto;

import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserDto 
{
    private Long id;
    private String username;
    private String email;

    private UserStatusDto status;
    
    // Include the list of tasks here
    private List<StudyTaskDto> tasks; 
    
    // Include their game history summary
    private List<GameStatsDto> gameHistory;
}