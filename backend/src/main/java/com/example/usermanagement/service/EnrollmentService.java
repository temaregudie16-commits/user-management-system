package com.example.usermanagement.service;

import com.example.usermanagement.dto.CourseResponse;
import com.example.usermanagement.dto.EnrollmentRequest;
import com.example.usermanagement.dto.EnrollmentResponse;
import com.example.usermanagement.entity.Course;
import com.example.usermanagement.entity.Enrollment;
import com.example.usermanagement.entity.User;
import com.example.usermanagement.exception.DuplicateEmailException;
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
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, UserRepository userRepository, CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getAll() {
        return enrollmentRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getAll(Long userId, Long courseId) {
        List<Enrollment> list;
        if (userId != null && courseId != null) {
            list = enrollmentRepository.findByUserIdAndCourseId(userId, courseId).map(List::of).orElse(List.of());
        } else if (userId != null) {
            list = enrollmentRepository.findByUserIdOrderByIdDesc(userId);
        } else if (courseId != null) {
            list = enrollmentRepository.findByCourseIdOrderByIdDesc(courseId);
        } else {
            list = enrollmentRepository.findAll();
        }
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getByUserId(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }
        return enrollmentRepository.findByUserIdOrderByIdDesc(userId).stream().map(this::toResponse).toList();
    }

    public EnrollmentResponse create(EnrollmentRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + request.getCourseId()));
        if (enrollmentRepository.existsByUserIdAndCourseId(user.getId(), course.getId())) {
            throw new DuplicateEmailException("This user is already enrolled in the selected course.");
        }
        Enrollment enrollment = Enrollment.builder()
                .user(user)
                .course(course)
                .enrollmentDate(LocalDate.now())
                .status(normalizeStatus(request.getStatus()))
                .build();
        return toResponse(enrollmentRepository.save(enrollment));
    }

    public EnrollmentResponse updateStatus(Long id, String status) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
        enrollment.setStatus(normalizeStatus(status));
        return toResponse(enrollmentRepository.save(enrollment));
    }

    public void delete(Long id) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
        enrollmentRepository.delete(enrollment);
    }

    /**
     * Returns courses for a user based on enrollment records (source of truth).
     * Also includes legacy direct-owned courses (course.user_id) that have no enrollment row,
     * so existing data continues to display on the user details page.
     */
    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesForUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }
        List<Enrollment> enrollments = enrollmentRepository.findByUserIdOrderByIdDesc(userId);
        // Map enrollments to course responses
        List<CourseResponse> result = new java.util.ArrayList<>(enrollments.stream().map(this::toCourseResponse).toList());

        // Include legacy courses owned directly by user but not present as enrollment
        java.util.Set<Long> enrolledCourseIds = enrollments.stream().map(e -> e.getCourse().getId()).collect(java.util.stream.Collectors.toSet());
        List<Course> legacy = courseRepository.findByUserIdOrderByIdAsc(userId);
        for (Course c : legacy) {
            if (!enrolledCourseIds.contains(c.getId())) {
                result.add(toLegacyCourseResponse(c));
            }
        }
        return result;
    }

    public Enrollment enrollUserInCourse(User user, Course course) {
        return enrollmentRepository.findByUserIdAndCourseId(user.getId(), course.getId())
                .orElseGet(() -> enrollmentRepository.save(Enrollment.builder()
                        .user(user)
                        .course(course)
                        .enrollmentDate(LocalDate.now())
                        .status("ACTIVE")
                        .build()));
    }

    private EnrollmentResponse toResponse(Enrollment e) {
        return EnrollmentResponse.builder()
                .id(e.getId())
                .userId(e.getUser().getId())
                .userName(e.getUser().getName())
                .userEmail(e.getUser().getEmail())
                .courseId(e.getCourse().getId())
                .courseCode(e.getCourse().getCourseCode())
                .courseName(e.getCourse().getCourseName())
                .enrollmentDate(e.getEnrollmentDate())
                .status(e.getStatus())
                .build();
    }

    private CourseResponse toCourseResponse(Enrollment e) {
        Course c = e.getCourse();
        return CourseResponse.builder()
                .id(c.getId())
                .courseCode(c.getCourseCode())
                .courseName(c.getCourseName())
                .description(c.getDescription())
                .category(c.getCategory())
                .status(c.getStatus())
                .userId(e.getUser().getId())
                .userName(e.getUser().getName())
                .enrollmentId(e.getId())
                .enrollmentDate(e.getEnrollmentDate())
                .enrollmentStatus(e.getStatus())
                .createdAt(c.getCreatedAt())
                .build();
    }

    private CourseResponse toLegacyCourseResponse(Course c) {
        return CourseResponse.builder()
                .id(c.getId())
                .courseCode(c.getCourseCode())
                .courseName(c.getCourseName())
                .description(c.getDescription())
                .category(c.getCategory())
                .status(c.getStatus())
                .userId(c.getUser() != null ? c.getUser().getId() : null)
                .userName(c.getUser() != null ? c.getUser().getName() : null)
                .enrollmentId(null)
                .enrollmentDate(null)
                .enrollmentStatus(null)
                .createdAt(c.getCreatedAt())
                .build();
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) return "ACTIVE";
        String v = status.trim().toUpperCase();
        return switch (v) {
            case "COMPLETED", "DROPPED", "ACTIVE" -> v;
            default -> "ACTIVE";
        };
    }
}
