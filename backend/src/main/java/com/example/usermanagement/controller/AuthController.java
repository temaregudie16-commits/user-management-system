package com.example.usermanagement.controller;

import com.example.usermanagement.dto.auth.AdminProfileResponse;
import com.example.usermanagement.dto.auth.AuthResponse;
import com.example.usermanagement.dto.auth.LoginRequest;
import com.example.usermanagement.service.AuthService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<AdminProfileResponse> me(Authentication authentication) {
        return ResponseEntity.ok(authService.getProfile(authentication.getName()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        // Stateless JWT: client discards token. Endpoint provided for API completeness.
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }
}
