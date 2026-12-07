package com.example.usermanagement.controller;

import com.example.usermanagement.repository.CourseRepository;
import com.example.usermanagement.repository.EnrollmentRepository;
import com.example.usermanagement.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class ReportsController {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public ReportsController(UserRepository userRepository, CourseRepository courseRepository, EnrollmentRepository enrollmentRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @GetMapping(value = "/users", produces = "text/csv")
    public ResponseEntity<byte[]> usersCsv() {
        String header = "ID,Name,Email,Status,CreatedAt\n";
        String rows = userRepository.findAll().stream()
                .map(u -> String.join(",", csv(u.getId()), csv(u.getName()), csv(u.getEmail()), csv(u.getStatus()), csv(u.getCreatedAt())))
                .collect(Collectors.joining("\n"));
        return csvResponse("users-report.csv", header + rows);
    }

    @GetMapping(value = "/courses", produces = "text/csv")
    public ResponseEntity<byte[]> coursesCsv() {
        String header = "ID,Code,Name,Category,Status,CreatedAt\n";
        String rows = courseRepository.findAll().stream()
                .map(c -> String.join(",", csv(c.getId()), csv(c.getCourseCode()), csv(c.getCourseName()), csv(c.getCategory()), csv(c.getStatus()), csv(c.getCreatedAt())))
                .collect(Collectors.joining("\n"));
        return csvResponse("courses-report.csv", header + rows);
    }

    @GetMapping(value = "/enrollments", produces = "text/csv")
    public ResponseEntity<byte[]> enrollmentsCsv() {
        String header = "ID,User,UserEmail,Course,CourseCode,EnrollmentDate,Status\n";
        String rows = enrollmentRepository.findAll().stream()
                .map(e -> String.join(",", csv(e.getId()), csv(e.getUser().getName()), csv(e.getUser().getEmail()), csv(e.getCourse().getCourseName()), csv(e.getCourse().getCourseCode()), csv(e.getEnrollmentDate()), csv(e.getStatus())))
                .collect(Collectors.joining("\n"));
        return csvResponse("enrollments-report.csv", header + rows);
    }

    private ResponseEntity<byte[]> csvResponse(String filename, String content) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(content.getBytes(StandardCharsets.UTF_8));
    }

    private String csv(Object value) {
        if (value == null) return "";
        String s = String.valueOf(value).replace("\"", "\"\"");
        if (s.contains(",") || s.contains("\"") || s.contains("\n")) {
            return "\"" + s + "\"";
        }
        return s;
    }
}
