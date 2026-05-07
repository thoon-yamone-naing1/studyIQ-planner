package com.example.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.StudyTaskDto;
import com.example.demo.service.StudyTaskService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/study-tasks")
public class StudyTaskController 
{
	private final StudyTaskService studyTaskService;
	
	@PostMapping("/user/{userId}")
	public StudyTaskDto createStudyTask(@RequestBody StudyTaskDto studyTaskDto,
			                            @PathVariable long userId)
	{
		return studyTaskService.createStudyTask(studyTaskDto, userId);
	}
	
	@PutMapping("/{taskId}")
	public ResponseEntity<StudyTaskDto> updateStudyTask(@PathVariable long taskId,
			                                            @RequestBody StudyTaskDto studyTaskDto)
	{
		StudyTaskDto updatedTask = studyTaskService.updateStudyTask(taskId, studyTaskDto);
		return ResponseEntity.ok(updatedTask);
	} 
	
	@DeleteMapping("/{taskId}")
	public ResponseEntity<Void> deleteStudyTask(@PathVariable long taskId)
	{
		studyTaskService.deleteStudyTask(taskId);
		return ResponseEntity.noContent().build();
	}
	
	@GetMapping("/user/{userId}")
	public List<StudyTaskDto> listAllStudyTask(@PathVariable long userId)
	{
		return studyTaskService.listAllStudyTask(userId);
	}	
	
	@PostMapping("/completed/{id}")
	public StudyTaskDto changeToCompleted(@PathVariable long id)
	{
		return studyTaskService.completed(id);
	}
	
	@PostMapping("/in-progress/{id}")
	public StudyTaskDto changeToInProgress(@PathVariable long id)
	{
		return studyTaskService.inProgress(id);
	}

}
