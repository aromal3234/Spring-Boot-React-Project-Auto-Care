package com.luminar.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luminar.dto.ChangePasswordRequest;
import com.luminar.dto.LoginRequest;
import com.luminar.dto.LoginResponse;
import com.luminar.entity.User;
import com.luminar.enums.Role;
import com.luminar.repository.UserRepository;
import com.luminar.security.CustomUserDetails;
import com.luminar.security.JwtService;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            JwtService jwtService,
            PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResponse login(LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getLoginId(), request.getPassword()));

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            User user = userDetails.getUser();

            if (Boolean.FALSE.equals(user.getIsActive())) {
                throw new IllegalStateException("User is inactive");
            }

            String token = jwtService.generateToken(user.getLoginId(), user.getRole().name());

            return new LoginResponse(
                    token,
                    user.getLoginId(),
                    user.getName(),
                    user.getRole(),
                    user.isMustChangePassword());
        } catch (AuthenticationException e) {
            throw new IllegalArgumentException("Invalid loginId or password");
        }
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        String loginId = getAuthenticatedLoginId();
        User user = userRepository.findByLoginId(loginId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        if (request.getNewPassword().equals(request.getCurrentPassword())) {
            throw new IllegalArgumentException("New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);
    }

    public String getAuthenticatedLoginId() {
        Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("User is not authenticated");
        }

        return authentication.getName();
    }

    public User getAuthenticatedUser() {
        String loginId = getAuthenticatedLoginId();
        return userRepository.findByLoginId(loginId)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }
}
