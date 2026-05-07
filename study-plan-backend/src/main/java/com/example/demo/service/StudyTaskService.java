package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import com.example.demo.dao.StudyTaskDao;
import com.example.demo.dao.UserDao;
import com.example.demo.dto.StudyTaskDto;
import com.example.demo.entity.StudyTask;
import com.example.demo.entity.User;
import com.example.demo.exception.InvalidDeadlineException;
import com.example.demo.exception.StudyTaskNotFoundException;
import com.example.demo.exception.UserNotFoundException;
import com.example.demo.util.StudyTaskUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StudyTaskService 
{
	private final StudyTaskDao studyTaskDao;
	private final UserDao userDao;
	
	public StudyTaskDto createStudyTask(StudyTaskDto studyTaskDto, long userId)
	{
		User user = userDao.findById(userId).orElseThrow(() -> new UserNotFoundException());
		
		if (studyTaskDto.getDeadline() == null || studyTaskDto.getStartDate() == null) 
		{
		    throw new InvalidDeadlineException();
		}

		if (studyTaskDto.getDeadline().isBefore(studyTaskDto.getStartDate())) 
		{
		    throw new InvalidDeadlineException();
		}
		
		StudyTask studyTask = StudyTaskUtil.toStudyTaskEntity(studyTaskDto);  // Convert DTO to Entity
		
		studyTask.setUser(user);
		studyTask.setCreatedAt(LocalDateTime.now());
		studyTask.setCompleted(false);
		studyTask = studyTaskDao.save(studyTask);              // Save Entity to Database
		
		return StudyTaskUtil.toStudyTaskDto(studyTask);
	}
	
	public StudyTaskDto updateStudyTask(long taskId, StudyTaskDto studyTaskDto)
	{
		StudyTask existingTask = studyTaskDao.findById(taskId)
				                             .orElseThrow(() -> new StudyTaskNotFoundException());
		
		if (studyTaskDto.getDeadline() == null || studyTaskDto.getStartDate() == null) {
		    throw new InvalidDeadlineException();
		}

		if (studyTaskDto.getDeadline().isBefore(studyTaskDto.getStartDate())) {
		    throw new InvalidDeadlineException();
		}
		
		existingTask.setTitle(studyTaskDto.getTitle());
		existingTask.setSubject(studyTaskDto.getSubject());
		existingTask.setDescription(studyTaskDto.getDescription());
		existingTask.setStartDate(studyTaskDto.getStartDate());
		existingTask.setDeadline(studyTaskDto.getDeadline());
		existingTask.setCompleted(studyTaskDto.isCompleted());
		
		StudyTask updatedTask = studyTaskDao.save(existingTask);
		
		return StudyTaskUtil.toStudyTaskDto(updatedTask);
	}
	
	public void deleteStudyTask(long taskId)
	{
		if(!studyTaskDao.existsById(taskId))
		{
			throw new StudyTaskNotFoundException();
		}
		studyTaskDao.deleteById(taskId);
	}

	public StudyTaskDto completed(long id) 
	{
		if(studyTaskDao.existsById(id))
		{
			StudyTask studyTask = findStudyTaskById(id);
			studyTask.setId(id);
			studyTask.setCompleted(true);
			studyTask = studyTaskDao.save(studyTask);
			return StudyTaskUtil.toStudyTaskDto(studyTask);
		} 
		throw new StudyTaskNotFoundException();
	}
	
	
	@Transactional
	public StudyTaskDto inProgress(long id)
	{
		StudyTask studyTask = findStudyTaskById(id);
		studyTask.setCompleted(false);

		return StudyTaskUtil.toStudyTaskDto(studyTask);
	}
	
	public StudyTask findStudyTaskById(long id) 
	{
        return studyTaskDao.findById(id)
                           .orElseThrow(() -> new StudyTaskNotFoundException());
    }
	
	public List<StudyTaskDto> listAllStudyTask(long userId) 
	{
        return studyTaskDao.findByUserId(userId) 
                           .stream()
                           .map(StudyTaskUtil::toStudyTaskDto)
                           .toList();
    }

}
