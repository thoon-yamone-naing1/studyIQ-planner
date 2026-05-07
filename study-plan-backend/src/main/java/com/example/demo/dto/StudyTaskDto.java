package com.example.demo.dto;

import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StudyTaskDto
{
    private Long id;
    private String subject;
	private String title;
	private String description;
    private LocalDateTime startDate;
	private LocalDateTime deadline;
	private LocalDateTime createdAt;
	private boolean completed;
	private int totalTasksCompleted;
	
}
