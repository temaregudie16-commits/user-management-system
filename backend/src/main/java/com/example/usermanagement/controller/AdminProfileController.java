package com.example.usermanagement.controller;

import com.example.usermanagement.dto.auth.AdminProfileResponse;
import com.example.usermanagement.dto.auth.ChangePasswordRequest;
import com.example.usermanagement.entity.Admin;
import com.example.usermanagement.exception.ResourceNotFoundException;
import com.example.usermanagement.repository.AdminRepository;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminProfileController {
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminProfileController(AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/profile")
    public ResponseEntity<AdminProfileResponse> profile(Authentication auth) {
        Admin admin = adminRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow(() -> new ResourceNotFoundException("Admin not found."));
        return ResponseEntity.ok(toDto(admin));
    }

    @PutMapping("/profile")
    public ResponseEntity<AdminProfileResponse> update(@RequestBody Map<String, String> body, Authentication auth) {
        Admin admin = adminRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow(() -> new ResourceNotFoundException("Admin not found."));
        if (body.get("name") != null && !body.get("name").isBlank()) admin.setName(body.get("name").trim());
        // email change kept simple for local project; in production require verification
        if (body.get("email") != null && !body.get("email").isBlank()) admin.setEmail(body.get("email").trim().toLowerCase());
        adminRepository.save(admin);
        return ResponseEntity.ok(toDto(admin));
    }

    @PutMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(@Valid @RequestBody ChangePasswordRequest req, Authentication auth) {
        Admin admin = adminRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow(() -> new ResourceNotFoundException("Admin not found."));
        if (!passwordEncoder.matches(req.getCurrentPassword(), admin.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Current password is incorrect."));
        }
        admin.setPassword(passwordEncoder.encode(req.getNewPassword()));
        adminRepository.save(admin);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully."));
    }

    private AdminProfileResponse toDto(Admin admin) {
        return AdminProfileResponse.builder().id(admin.getId()).name(admin.getName()).email(admin.getEmail()).role(admin.getRole()).build();
    }
}
