package com.example.demo.util;

import org.springframework.beans.BeanUtils;
import com.example.demo.dto.StudyTaskDto;
import com.example.demo.entity.StudyTask;

public class StudyTaskUtil 
{
	public static StudyTaskDto toStudyTaskDto(StudyTask studyTask)
	{
		StudyTaskDto studyTaskDto = new StudyTaskDto();
		BeanUtils.copyProperties(studyTask, studyTaskDto);
		return studyTaskDto;
	}
	
	public static StudyTask toStudyTaskEntity(StudyTaskDto studyTaskDto)
	{
		StudyTask studyTask = new StudyTask();
		BeanUtils.copyProperties(studyTaskDto, studyTask);
		return studyTask;
	}

}
