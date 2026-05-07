package com.example.demo.exception;

import java.time.LocalDateTime;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler
{
	@ExceptionHandler(value = {InvalidDeadlineException.class,
			                   StudyTaskNotFoundException.class,
			                   UserNotFoundException.class})
	public ResponseEntity handleGlobalException(Exception e, WebRequest request) throws Exception
	{
		return handleExceptionInternal(e, message(e), new HttpHeaders(), HttpStatus.BAD_REQUEST, request);
	}
	
	private ApiError message(Exception e)
	{
		String errorMessage = e.getMessage();
		
		return new ApiError(errorMessage, LocalDateTime.now(), HttpStatus.BAD_REQUEST.value());
	}

}
