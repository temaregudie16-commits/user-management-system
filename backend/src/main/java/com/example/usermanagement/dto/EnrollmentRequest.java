package com.example.usermanagement.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EnrollmentRequest {
    @NotNull(message = "User ID is required")
    private Long userId;
    @NotNull(message = "Course ID is required")
    private Long courseId;
    private String status; // ACTIVE, COMPLETED, DROPPED
}
