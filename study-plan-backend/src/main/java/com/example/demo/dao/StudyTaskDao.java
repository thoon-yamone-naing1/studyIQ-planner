package com.example.demo.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.StudyTask;

public interface StudyTaskDao extends JpaRepository<StudyTask, Long>
{
	List<StudyTask> findByUserId(Long userId);

}
