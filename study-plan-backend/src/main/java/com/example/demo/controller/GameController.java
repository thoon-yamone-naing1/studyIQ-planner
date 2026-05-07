package com.example.demo.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.UserStatusDto;
import com.example.demo.service.GameService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/games")
@CrossOrigin("*")
@RequiredArgsConstructor
public class GameController 
{

    private final GameService gameService;

    // Call this when the Dashboard loads
    @GetMapping("/status/{userId}")
    public ResponseEntity<UserStatusDto> getStatus(@PathVariable Long userId) 
    {
        return ResponseEntity.ok(gameService.getUserStatus(userId));
    }

    // Call this when a user finishes a game session (e.g., Stroop or Memory)
    @PostMapping("/record")
    public ResponseEntity<UserStatusDto> recordResult(
            @RequestParam Long userId,
            @RequestParam String gameType,
            @RequestParam int points,
            @RequestParam int stars) 
    {
        return ResponseEntity.ok(gameService.recordGameResult(userId, gameType, points, stars));
    }
}