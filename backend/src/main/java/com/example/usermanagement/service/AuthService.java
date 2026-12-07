package com.example.usermanagement.service;

import com.example.usermanagement.dto.auth.AdminProfileResponse;
import com.example.usermanagement.dto.auth.AuthResponse;
import com.example.usermanagement.dto.auth.LoginRequest;
import com.example.usermanagement.entity.Admin;
import com.example.usermanagement.exception.ResourceNotFoundException;
import com.example.usermanagement.repository.AdminRepository;
import com.example.usermanagement.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AdminRepository adminRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        Admin admin = adminRepository.findByEmailIgnoreCase(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        String token = jwtService.generateToken(admin.getEmail(), admin.getRole());
        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .expiresInMs(jwtService.getExpirationMs())
                .admin(toProfile(admin))
                .build();
    }

    public AdminProfileResponse getProfile(String email) {
        Admin admin = adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found."));
        return toProfile(admin);
    }

    public AdminProfileResponse toProfile(Admin admin) {
        return AdminProfileResponse.builder()
                .id(admin.getId())
                .name(admin.getName())
                .email(admin.getEmail())
                .role(admin.getRole())
                .build();
    }
}
