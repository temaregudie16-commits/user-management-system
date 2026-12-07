package com.example.usermanagement.dto.auth;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String tokenType;
    private long expiresInMs;
    private AdminProfileResponse admin;
}
