package com.example.demo;

import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import com.example.demo.exception.GlobalExceptionHandler;
import com.example.demo.service.AuthService;
import lombok.RequiredArgsConstructor;

@SpringBootApplication
@RequiredArgsConstructor
public class StudyPlanBackendApplication 
{
    private final GlobalExceptionHandler globalExceptionHandler;
	private final AuthService authService;
	
	@Bean
	public ApplicationRunner runner()
	{
		return r -> {
//			authService.init();
		};
	}

	public static void main(String[] args) 
	{
		SpringApplication.run(StudyPlanBackendApplication.class, args);
		
	}

}
