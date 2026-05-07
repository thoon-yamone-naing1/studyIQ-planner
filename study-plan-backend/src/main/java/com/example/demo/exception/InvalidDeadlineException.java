package com.example.demo.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class InvalidDeadlineException extends ResponseStatusException
{
	public InvalidDeadlineException()
	{
		super(HttpStatus.BAD_REQUEST, "Deadline cannot be before start date.");
	}

}
