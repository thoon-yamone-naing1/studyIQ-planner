package com.example.demo.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "user_status")
@Getter
@Setter
@NoArgsConstructor
public class UserStatus 
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int totalPoints;
    private int totalTasksCompleted;
    private int totalStarsCollected;

    private boolean canUnlockGame2;
    private boolean canUnlockGame3;
    private boolean canUnlockGame4;
    private boolean canUnlockGame5;
    private boolean canUnlockGame6;
    private boolean canUnlockGame7;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}