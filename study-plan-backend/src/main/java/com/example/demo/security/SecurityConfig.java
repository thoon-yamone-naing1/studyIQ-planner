package com.example.demo.security;

import java.util.List;
import org.jspecify.annotations.Nullable;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig
{
	private final UserDetailsService userDetailsService;
	
	@Bean
	public PasswordEncoder passwordEncoder()
	{
		return new BCryptPasswordEncoder();
	}
	
	@Bean
	public AuthenticationManager authenticationManager(AuthenticationConfiguration config)throws Exception
	{
		return config.getAuthenticationManager();
	}
	
	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception
	{
		http.httpBasic(Customizer.withDefaults());
		http.cors(c -> c.configurationSource(coursConfigurationSource()));
		http.authorizeHttpRequests(c -> {
			
			c.requestMatchers("/api/auth/**").permitAll();
			
			// 1. PUBLIC (GUESTS): Can see study tasks & schedule
            // guests can see everything EXCEPT games
            c.requestMatchers("/api/study-tasks/**", "/api/schedule/**", "/api/progress/**").permitAll();
            
            // 2. REGISTERED ONLY (USER & ADMIN): Both can play games
            c.requestMatchers("/api/games/**").hasAnyRole("USER", "ADMIN");
            
            // 3. ADMIN ONLY: Exclusive admin features (if any)
            c.requestMatchers("/api/admin/**").hasRole("ADMIN");
            
           
			c.anyRequest().authenticated();
		});
		
		http.csrf(c -> c.disable());		
		return http.build();
	}
	
	public CorsConfigurationSource coursConfigurationSource() {
		return r ->{
			CorsConfiguration config=new CorsConfiguration();
			config.setExposedHeaders(List.of("*"));
			config.setAllowedHeaders(List.of("*"));
			config.setAllowCredentials(true);
			config.setAllowedOrigins(List.of("http://localhost:5173"));
			config.setAllowedMethods(List.of("*"));
			return config;
		};
	}
	
	


}
