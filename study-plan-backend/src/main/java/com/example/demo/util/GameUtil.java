package com.example.demo.util;

import org.springframework.beans.BeanUtils;

import com.example.demo.dto.GameStatsDto;
import com.example.demo.entity.GameStats;
import com.example.demo.entity.User;

public class GameUtil 
{
	public static GameStatsDto toGameStatsDto(GameStats gameStats)
	{
		if(gameStats == null)
			return null;
		
		GameStatsDto gameStatsDto = new GameStatsDto();
		BeanUtils.copyProperties(gameStats, gameStatsDto);
		
		if(gameStats.getUser() != null)
		{
			gameStatsDto.setUserId(gameStats.getUser().getId());
		}
 
		return gameStatsDto;
	}
	
	public static GameStats toGameStatsEntity(GameStatsDto gameStatsDto, User user)
	{
	    if(gameStatsDto == null)
	        return null;
	    
	    GameStats gameStats = new GameStats();
	    BeanUtils.copyProperties(gameStatsDto, gameStats);
	    
	    // Explicitly link the user since BeanUtils doesn't know 
	    // how to find a User object from a Long ID
	    if(user != null) {
	        gameStats.setUser(user);
	    }
	    
	    return gameStats;
	}
}
