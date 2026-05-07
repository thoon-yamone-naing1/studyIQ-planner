package com.example.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.example.demo.dao.UserDao;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.User;
import com.example.demo.exception.UserNotFoundException;
import com.example.demo.service.AuthService;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController 
{
	private final AuthService authService;
	private final UserDao userDao;
	
	public record LoginRequest(
			String username,
			String password) {}
	
	public record LoginResponse(
			String role,
			Long userId) {}

	
	@PostMapping("/login")
	public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request)
	{
		String role = authService.login(request.username, request.password);
		
		User user = userDao.findByUsername(request.username)
				           .orElseThrow(() -> new UserNotFoundException());
		
		return ResponseEntity.ok(new LoginResponse(role, user.getId()));
	}
	
	@PostMapping("/register")
	public ResponseEntity<String> register(@RequestBody RegisterDto registerDto)
	{
		String returnString = authService.register(registerDto);
		
		return ResponseEntity.status(HttpStatus.CREATED).body(returnString);
	}

}
