package com.example.usermanagement.controller;

import com.example.usermanagement.dto.CourseRequest;
import com.example.usermanagement.dto.CourseResponse;
import com.example.usermanagement.dto.UserRequest;
import com.example.usermanagement.dto.UserResponse;
import com.example.usermanagement.service.CourseService;
import com.example.usermanagement.service.EnrollmentService;
import com.example.usermanagement.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final CourseService courseService;
    private final EnrollmentService enrollmentService;

    public UserController(UserService userService, CourseService courseService, EnrollmentService enrollmentService) {
        this.userService = userService;
        this.courseService = courseService;
        this.enrollmentService = enrollmentService;
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PostMapping
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody UserRequest request) {
        UserResponse created = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(@PathVariable Long id, @Valid @RequestBody UserRequest request) {
        return ResponseEntity.ok(userService.updateUser(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // User-scoped course endpoints (enrollment-based; includes legacy owned courses)
    @GetMapping("/{userId}/courses")
    public ResponseEntity<List<CourseResponse>> getCoursesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(enrollmentService.getCoursesForUser(userId));
    }

    @PostMapping("/{userId}/courses")
    public ResponseEntity<CourseResponse> createCourseForUser(@PathVariable Long userId,
                                                              @Valid @RequestBody CourseRequest request) {
        CourseResponse created = courseService.createCourse(userId, request);
        // Ensure an enrollment record exists so the relationship is explicit
        courseService.linkCourseToUserEnrollment(created.getId(), userId);
        // Return the enrollment-aware view
        List<CourseResponse> courses = enrollmentService.getCoursesForUser(userId);
        CourseResponse result = courses.stream().filter(c -> c.getId().equals(created.getId())).findFirst().orElse(created);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }
}
