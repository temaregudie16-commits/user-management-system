package com.example.usermanagement.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseResponse {
    private Long id;
    private String courseCode;
    private String courseName;
    private String description;
    private String category;
    private String status;
    private Long userId;
    private String userName;
    private Long enrollmentId;
    private LocalDate enrollmentDate;
    private String enrollmentStatus;
    private LocalDateTime createdAt;
}
