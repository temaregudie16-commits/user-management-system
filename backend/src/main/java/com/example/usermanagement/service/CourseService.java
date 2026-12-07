package com.example.usermanagement.service;

import com.example.usermanagement.dto.CourseRequest;
import com.example.usermanagement.dto.CourseResponse;
import com.example.usermanagement.entity.Course;
import com.example.usermanagement.entity.Enrollment;
import com.example.usermanagement.entity.User;
import com.example.usermanagement.exception.ResourceNotFoundException;
import com.example.usermanagement.repository.CourseRepository;
import com.example.usermanagement.repository.EnrollmentRepository;
import com.example.usermanagement.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public CourseService(CourseRepository courseRepository, UserRepository userRepository, EnrollmentRepository enrollmentRepository) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesByUserId(Long userId) {
        ensureUserExists(userId);
        return courseRepository.findByUserIdOrderByIdAsc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
        return toResponse(course);
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getAllCourses() {
        return courseRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public CourseResponse createCourse(Long userId, CourseRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Course course = Course.builder()
                .courseCode(normalize(request.getCourseCode()))
                .courseName(request.getCourseName().trim())
                .description(normalize(request.getDescription()))
                .category(normalize(request.getCategory()))
                .status(normalizeStatus(request.getStatus()))
                .user(user)
                .build();

        Course saved = courseRepository.save(course);
        return toResponse(saved);
    }

    public void linkCourseToUserEnrollment(Long courseId, Long userId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        enrollmentRepository.findByUserIdAndCourseId(userId, courseId).orElseGet(() ->
                enrollmentRepository.save(Enrollment.builder()
                        .user(user)
                        .course(course)
                        .enrollmentDate(LocalDate.now())
                        .status("ACTIVE")
                        .build()));
    }

    public CourseResponse updateCourse(Long courseId, CourseRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));

        if (request.getCourseCode() != null && !request.getCourseCode().isBlank()) {
            course.setCourseCode(request.getCourseCode().trim());
        }
        course.setCourseName(request.getCourseName().trim());
        course.setDescription(normalize(request.getDescription()));
        course.setCategory(normalize(request.getCategory()));
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            course.setStatus(normalizeStatus(request.getStatus()));
        }
        Course updated = courseRepository.save(course);
        return toResponse(updated);
    }

    public void deleteCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + courseId));
        courseRepository.delete(course);
    }

    private void ensureUserExists(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }
    }

    private CourseResponse toResponse(Course course) {
        return CourseResponse.builder()
                .id(course.getId())
                .courseCode(course.getCourseCode())
                .courseName(course.getCourseName())
                .description(course.getDescription())
                .category(course.getCategory())
                .status(course.getStatus())
                .userId(course.getUser() != null ? course.getUser().getId() : null)
                .userName(course.getUser() != null ? course.getUser().getName() : null)
                .createdAt(course.getCreatedAt())
                .build();
    }

    private String normalize(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) return "ACTIVE";
        String v = status.trim().toUpperCase();
        return "INACTIVE".equals(v) ? "INACTIVE" : "ACTIVE";
    }
}
