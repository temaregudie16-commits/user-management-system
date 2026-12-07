package com.example.usermanagement.repository;

import com.example.usermanagement.entity.Enrollment;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByUserIdOrderByIdDesc(Long userId);
    List<Enrollment> findByCourseIdOrderByIdDesc(Long courseId);
    Optional<Enrollment> findByUserIdAndCourseId(Long userId, Long courseId);
    boolean existsByUserIdAndCourseId(Long userId, Long courseId);
    long countByUserId(Long userId);
    long countByCourseId(Long courseId);

    @Query("SELECT e.course.id, e.course.courseName, COUNT(e) FROM Enrollment e GROUP BY e.course.id, e.course.courseName ORDER BY COUNT(e) DESC")
    List<Object[]> findPopularCourses();
}
