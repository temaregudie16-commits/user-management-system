package com.example.usermanagement.controller;

import com.example.usermanagement.repository.CourseRepository;
import com.example.usermanagement.repository.EnrollmentRepository;
import com.example.usermanagement.repository.UserRepository;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public DashboardController(UserRepository userRepository, CourseRepository courseRepository, EnrollmentRepository enrollmentRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> statistics() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalUsers", userRepository.count());
        map.put("totalCourses", courseRepository.count());
        map.put("totalEnrollments", enrollmentRepository.count());
        map.put("activeUsers", userRepository.findAll().stream().filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus())).count());
        return ResponseEntity.ok(map);
    }
}
