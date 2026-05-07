package com.example.demo.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dao.UserDao;
import com.example.demo.dto.UserStatusDto;
import com.example.demo.entity.GameStats;
import com.example.demo.entity.StudyTask;
import com.example.demo.entity.User;
import com.example.demo.entity.UserStatus;
import com.example.demo.exception.UserNotFoundException;
import com.example.demo.util.UserStatusUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GameService {

	private final UserDao userDao;

	/**
	 * Records a new game session and returns the updated user status. Uses
	 * UserStatusUtil for clean DTO conversion.
	 */
	@Transactional
	public UserStatusDto recordGameResult(Long userId, String gameType, int points, int stars) 
	{
		User user = userDao.findById(userId)
				           .orElseThrow(() -> new UserNotFoundException());

		// 1. Create the session stats
		GameStats newStats = new GameStats(gameType, points, stars, user);

		// 2. Add to user (Updates gameHistory list and triggers internal User logic)
		user.addGameStat(newStats);

		// 3. Recalculate status and convert to DTO using your Util
		UserStatus status = syncAndCalculateStatus(user);

		return UserStatusUtil.toUserStatusDto(status);
	}

	/**
	 * Fetches the current status for the Dashboard.
	 */
	@Transactional(readOnly = true)
	public UserStatusDto getUserStatus(Long userId) 
	{
		User user = userDao.findById(userId)
				           .orElseThrow(() -> new UserNotFoundException());

		UserStatus status = syncAndCalculateStatus(user);

		return UserStatusUtil.toUserStatusDto(status);
	}

	/**
	 * Internal Logic: Refreshes the UserStatus entity based on Task and Game
	 * history. This ensures the Stars and Points are always synced before sending
	 * to Frontend.
	 */
	private UserStatus syncAndCalculateStatus(User user)
	{
		UserStatus status = user.getUserStatus();

		if (status == null) 
		{
			status = new UserStatus();
			user.setUserStatus(status);
		}

		// A. Points from Study Tasks (10 points per completion)
		int completedTasks = (int) user.getTasks()
				                       .stream()
				                       .filter(StudyTask::isCompleted)
				                       .count();
		
		int taskPoints = completedTasks * 10;

		// B. Points from Games
		int gamePoints = user.getGameHistory()
				             .stream()
				             .mapToInt(GameStats::getPointsEarned)
				             .sum();

		// C. Stars Calculation (3 Tasks = 1 Star + Stars earned in Games)
		int taskStars = completedTasks / 3;
		int gameStars  = user.getGameHistory()
				             .stream()
				             .mapToInt(GameStats::getStarsEarned)
				             .sum();

		int totalPoints = taskPoints + gamePoints;
		int totalStars = taskStars + gameStars;

		// Update the Entity fields
		status.setTotalTasksCompleted(completedTasks);
		status.setTotalPoints(totalPoints);
		status.setTotalStarsCollected(totalStars);

		// D. Unlock Logic (Synced with your React Frontend requirements)

		// Game 2: Reaction Click (2 Stars & 100 Points)
		status.setCanUnlockGame2(totalStars >= 2 && totalPoints >= 100);

		// Game 3: Memory Match (3 Stars & 200 Points)
		status.setCanUnlockGame3(totalStars >= 3 && totalPoints >= 200);

		// Game 4: Stroop Test (4 Stars & 300 Points)
		status.setCanUnlockGame4(totalStars >= 4 && totalPoints >= 300);

		// Game 5: Sequence Game (5 Stars & 400 Points)
		status.setCanUnlockGame5(totalStars >= 5 && totalPoints >= 400);

		// Game 6: Path Finder (6 Stars & 500 Points)
		status.setCanUnlockGame6(totalStars >= 6 && totalPoints >= 500);

		// Game 7: Sudoku (7 Stars & 600 Points)
		status.setCanUnlockGame7(totalStars >= 7 && totalPoints >= 600);

		return status;
	}
}