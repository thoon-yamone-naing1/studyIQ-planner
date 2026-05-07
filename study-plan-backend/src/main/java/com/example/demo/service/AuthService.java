package com.example.demo.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.example.demo.dao.RoleDao;
import com.example.demo.dao.UserDao;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.Role;
import com.example.demo.entity.RoleName;
import com.example.demo.entity.User;
import com.example.demo.entity.UserStatus;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService 
{
	private final RoleDao roleDao;
	private final UserDao userDao;
	private final PasswordEncoder passwordEncoder;
	private final AuthenticationManager authenticationManager;

	public String login(String username, String password) 
	{
		var auth = new UsernamePasswordAuthenticationToken(username, password);
		Authentication authentication = authenticationManager.authenticate(auth);
		SecurityContextHolder.getContext().setAuthentication(authentication);
		StringBuilder sb = new StringBuilder();

		for (var authority : authentication.getAuthorities()) 
		{
			if (authority.getAuthority().startsWith("ROLE_")) 
			{
				sb.append(authority);
			}
		}
		System.out.println("===================" + sb.toString());
		return sb.toString();
	}

	  @Transactional
	    public String register(RegisterDto registerDto) 
	    {
	        if (userDao.existsByUsername(registerDto.username())) 
	        {
	            return "Username already taken!";
	        }

	        User user = new User(registerDto.username(), 
	        		             passwordEncoder.encode(registerDto.password()),
	        		             registerDto.email());

	       
	        Role userRole = roleDao.findByRoleName(RoleName.ROLE_USER)
	                               .orElseThrow(() -> new RuntimeException("ROLE_USER doesn't found."));
	        
	        user.addRole(userRole);
	        userDao.save(user);

	        return "Registration successful! You can now login to access all features.";
	     }

	@Transactional
	public void init() 
	{
		Role admin = new Role();
		admin.setRoleName(RoleName.ROLE_ADMIN);

		Role user = new Role();
		user.setRoleName(RoleName.ROLE_USER);

		Role guest = new Role();
		guest.setRoleName(RoleName.ROLE_GUEST);
		
		roleDao.save(admin);
		roleDao.save(user);
		roleDao.save(guest);

		// User
		// 1. Create the Main User
//		User user1 = new User("Wisteria", passwordEncoder.encode("12345"), "wisteria@mail.com");
//		user1.addRole(user);
//		// 2. Initialize the UserStatus with your specific values
//		UserStatus status = new UserStatus();
//		status.setTotalPoints(7000);
//		status.setTotalStarsCollected(20);
//		status.setTotalTasksCompleted(0); // Set this based on your needs
//
//		// 3. Set Unlock Flags (Setting Game 2 to true as requested)
//		status.setCanUnlockGame2(true);
//
//		// If you want them to have others unlocked based on their 20 stars:
//		status.setCanUnlockGame3(true);
//		status.setCanUnlockGame4(true);
//		status.setCanUnlockGame5(true);
//		status.setCanUnlockGame6(true);
//		status.setCanUnlockGame7(true); 
//
//		// 4. Link the two (Bi-directional)
//		user1.setUserStatus(status);
//
//		// 5. Save the User (The Status will save automatically due to CascadeType.ALL)
//		userDao.save(user1);



	}
}
