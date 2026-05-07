package com.example.demo.entity;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@Table(name = "users")
public class User 
{
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(unique = true)
	private String username;
	
	private String password;
	private String email;
	
	@ManyToMany(fetch = FetchType.EAGER)
	private Set<Role> roles = new HashSet<>();
	
	public void addRole(Role role)
	{
		roles.add(role);
	}

	public User(String username, String password, String email) 
	{
		super();
		this.username = username;
		this.password = password;
		this.email = email;
	}
	
	@OneToMany(mappedBy = "user")
	private List<StudyTask> tasks = new ArrayList<>();
	
	public void addStudyTask(StudyTask studyTask) 
	{
		studyTask.setUser(this);
        tasks.add(studyTask);
	}
	

	@OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<GameStats> gameHistory = new ArrayList<>();

	public void addGameStat(GameStats gameStat) 
	{
	    gameStat.setUser(this); 
	    this.gameHistory.add(gameStat);

	    if (this.userStatus != null) 
	    {
	        this.userStatus.setTotalPoints(
	            this.userStatus.getTotalPoints() + gameStat.getPointsEarned()
	        );

	        this.userStatus.setTotalStarsCollected(
	            this.userStatus.getTotalStarsCollected() + gameStat.getStarsEarned()
	        );
	    }
	}
	
	@OneToOne(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
	private UserStatus userStatus;

	public void setUserStatus(UserStatus status) 
	{
	    this.userStatus = status;
	    if (status != null) {
	        status.setUser(this);
	    }
	}

}
