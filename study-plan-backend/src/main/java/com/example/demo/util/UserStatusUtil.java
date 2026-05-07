package com.example.demo.util;

import org.springframework.beans.BeanUtils;

import com.example.demo.dto.UserStatusDto;
import com.example.demo.entity.User;
import com.example.demo.entity.UserStatus;

public class UserStatusUtil 
{
	public static UserStatusDto toUserStatusDto(UserStatus userStatus)
	{
		if(userStatus == null)
			return null;
		
		UserStatusDto userStatusDto = new UserStatusDto();
		BeanUtils.copyProperties(userStatus, userStatusDto);
		
		if(userStatus.getUser() != null)
		{
			userStatusDto.setUsername(userStatus.getUser().getUsername());
		}
		return userStatusDto;
	}
	
	public static UserStatus toUserStatusEntity(UserStatusDto userStatusDto, User user)
	{
		if(userStatusDto == null)
			return null;
		
		UserStatus userStatus = new UserStatus();
		BeanUtils.copyProperties(userStatusDto, userStatus);
		
		if(user != null)
		{
			userStatus.setUser(user);
		}
		return userStatus;
	}
	

}
