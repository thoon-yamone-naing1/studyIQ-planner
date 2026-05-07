package com.example.demo.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class StudyTaskNotFoundException extends ResponseStatusException
{
	public StudyTaskNotFoundException()
	{
		super(HttpStatus.BAD_REQUEST, "Study Task doesn't found.");
	}

}
