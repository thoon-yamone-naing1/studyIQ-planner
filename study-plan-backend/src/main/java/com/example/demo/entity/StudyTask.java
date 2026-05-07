package com.example.demo.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class StudyTask 
{
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	private String title;
	private String subject;
	
	@Column(columnDefinition = "text")
	private String description;
	
	@Column(name = "start_date", nullable = false, updatable = false)
	private LocalDateTime startDate;
	
	@Column(nullable = false, updatable = false)
	private LocalDateTime deadline;
	
	@Column(name = "created_at")
	private LocalDateTime createdAt = LocalDateTime.now();
	
	private boolean completed;
	
	@ManyToOne
	@JoinColumn(name = "user_id")
	private User user;
	
	

}
