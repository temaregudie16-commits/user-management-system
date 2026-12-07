package com.example.usermanagement.config;

import com.example.usermanagement.entity.Course;
import com.example.usermanagement.entity.User;
import com.example.usermanagement.repository.UserRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    CommandLineRunner seedSampleData(UserRepository userRepository) {
        return args -> {
            if (userRepository.count() > 0) {
                log.info("Database already contains users; skipping sample data seeding.");
                return;
            }

            User abebe = User.builder()
                    .name("Abebe Kebede")
                    .email("abebe@gmail.com")
                    .build();
            abebe.getCourses().addAll(List.of(
                    course("Java Programming", "Core Java concepts, OOP, and application development.", abebe),
                    course("Database Management", "Relational database design, SQL, and MySQL fundamentals.", abebe),
                    course("Web Development", "Building modern web applications with HTML, CSS, and JavaScript.", abebe)
            ));

            User hana = User.builder()
                    .name("Hana Ali")
                    .email("hana@gmail.com")
                    .build();
            hana.getCourses().addAll(List.of(
                    course("React Development", "Component-based frontend development with React.", hana),
                    course("Computer Networks", "Networking fundamentals, protocols, and architecture.", hana)
            ));

            User dawit = User.builder()
                    .name("Dawit Alemu")
                    .email("dawit@gmail.com")
                    .build();
            dawit.getCourses().addAll(List.of(
                    course("Python Programming", "Python fundamentals for scripting and application development.", dawit),
                    course("Artificial Intelligence", "Introduction to AI concepts and practical applications.", dawit)
            ));

            userRepository.saveAll(List.of(abebe, hana, dawit));
            log.info("Seeded sample users and courses.");
        };
    }

    private Course course(String name, String description, User user) {
        return Course.builder()
                .courseName(name)
                .description(description)
                .user(user)
                .build();
    }
}
