package com.example.demo.exception;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ApiError
{
	private String errorMessage;
	private LocalDateTime errorOccuredTime;
	private int statusCode;

}
