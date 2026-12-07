package com.example.usermanagement.dto;

import java.time.LocalDate;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class EnrollmentResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private Long courseId;
    private String courseCode;
    private String courseName;
    private LocalDate enrollmentDate;
    private String status;
}
