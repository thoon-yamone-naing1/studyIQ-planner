package com.example.demo.util;

import java.util.stream.Collectors;

import org.springframework.beans.BeanUtils;

import com.example.demo.dto.StudyTaskDto;
import com.example.demo.dto.UserDto;
import com.example.demo.dto.UserStatusDto;
import com.example.demo.entity.User;

public class UserUtil 
{
	public static UserDto toUserDto(User user)
	{
		if(user == null)
			return null;
		
		UserDto userDto = new UserDto();
		BeanUtils.copyProperties(user, userDto);
		
		if(user.getTasks() != null)
		{
			userDto.setTasks(user.getTasks()
					             .stream()
					             .map(studyTask -> {
					            	 StudyTaskDto studyTaskDto = new StudyTaskDto();
					            	 BeanUtils.copyProperties(studyTask, studyTaskDto);
					            	 return studyTaskDto;
					             }).collect(Collectors.toList()));
		}
		
		UserStatusDto userStatusDto = new UserStatusDto();
		userStatusDto.setTotalPoints(0);
		userDto.setStatus(userStatusDto);
		
		return userDto;
	}
	
	public static User toUserEntity(UserDto userDto)
	{
		User user = new User();
		BeanUtils.copyProperties(userDto, user);
		
		return user;
	}

}
