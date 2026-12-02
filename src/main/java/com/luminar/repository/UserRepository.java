package com.luminar.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.luminar.entity.User;
import com.luminar.enums.Role;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByLoginId(String loginId);

    boolean existsByLoginId(String loginId);

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByLoginIdAndIsActiveTrue(String loginId);

    Optional<User> findByLoginIdAndRole(String loginId, Role role);

    Optional<User> findByRole(Role role);
}