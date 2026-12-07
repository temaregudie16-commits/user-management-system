package com.example.usermanagement.dto.auth;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminProfileResponse {
    private Long id;
    private String name;
    private String email;
    private String role;
}
