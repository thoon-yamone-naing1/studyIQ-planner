package com.example.demo.service;

import org.springframework.stereotype.Service;
import com.example.demo.dao.UserDao;
import com.example.demo.dto.UserDto;
import com.example.demo.entity.User;
import com.example.demo.exception.UserNotFoundException;
import com.example.demo.util.GameUtil;
import com.example.demo.util.StudyTaskUtil;
import com.example.demo.util.UserUtil;
import com.example.demo.util.UserStatusUtil; // Import your new Util

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService 
{
    private final UserDao userDao;
    
    public UserDto getUserById(Long userId)
    {
        User user = userDao.findById(userId)
                    .orElseThrow(() -> new UserNotFoundException());
        
        return UserUtil.toUserDto(user);
    }
    
    public UserDto getUserProfile(Long userId)
    {
        User user = userDao.findById(userId).orElseThrow(() -> new UserNotFoundException());
        
        // 1. Convert basic info using the pure Util
        UserDto userDto = UserUtil.toUserDto(user);
        
        // 2. Use the Util to set the Status from the existing Entity
        // No more manual calculation here!
        userDto.setStatus(UserStatusUtil.toUserStatusDto(user.getUserStatus()));
        
        // 3. Map collections
        userDto.setTasks(user.getTasks()
                     .stream()
                     .map(StudyTaskUtil::toStudyTaskDto)
                     .toList());
        
        userDto.setGameHistory(user.getGameHistory()
                           .stream()
                           .map(GameUtil::toGameStatsDto)
                           .toList());
        
        return userDto;
    }
}