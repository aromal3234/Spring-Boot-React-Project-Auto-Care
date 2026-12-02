package com.luminar.security;

import java.io.IOException;

import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.luminar.entity.User;
import com.luminar.enums.Role;
import com.luminar.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class PasswordChangeRequiredFilter extends OncePerRequestFilter {

    private final UserRepository userRepository;

    public PasswordChangeRequiredFilter(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        if (path.startsWith("/api/auth/")) {
            return true;
        }

        return false;
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        String loginId = request.getUserPrincipal() == null ? null : request.getUserPrincipal().getName();
        if (loginId == null) {
            filterChain.doFilter(request, response);
            return;
        }

        User user = userRepository.findByLoginId(loginId).orElse(null);
        if (user == null || Boolean.FALSE.equals(user.getIsActive())) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "User is not active");
            return;
        }

        if (user.isMustChangePassword() && user.getRole() == Role.MECHANIC) {
            String path = request.getServletPath();
            if (!path.equals("/api/auth/change-password")) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.setContentType("application/json");
                response.getWriter().write("{\"message\":\"Password change required before accessing protected APIs.\"}");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}
