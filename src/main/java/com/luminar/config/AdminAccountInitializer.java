package com.luminar.config;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.luminar.entity.User;
import com.luminar.enums.Role;
import com.luminar.repository.UserRepository;

@Component
public class AdminAccountInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.login-id:admin}")
    private String adminLoginId;

    @Value("${app.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${app.admin.email:admin@autocare.com}")
    private String adminEmail;

    public AdminAccountInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        boolean adminExists = userRepository.findByRole(Role.ADMIN).isPresent();
        if (adminExists) {
            return;
        }

        User admin = new User();
        admin.setLoginId(adminLoginId);
        admin.setName("System Administrator");
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setIsActive(true);
        admin.setMustChangePassword(false);
        admin.setCreatedAt(LocalDateTime.now());
        admin.setUpdatedAt(LocalDateTime.now());

        userRepository.save(admin);
    }
}
