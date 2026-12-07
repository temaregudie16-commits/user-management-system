package com.example.usermanagement.config;

import com.example.usermanagement.entity.Admin;
import com.example.usermanagement.repository.AdminRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminSeeder {
    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    @Bean
    CommandLineRunner seedAdmin(AdminRepository adminRepository,
                                PasswordEncoder passwordEncoder,
                                @Value("${app.admin.name:Administrator}") String name,
                                @Value("${app.admin.email:admin@edumanage.com}") String email,
                                @Value("${app.admin.password}") String password) {
        return args -> {
            if (adminRepository.count() > 0) {
                return;
            }
            Admin admin = Admin.builder()
                    .name(name)
                    .email(email.trim().toLowerCase())
                    .password(passwordEncoder.encode(password))
                    .role("ADMIN")
                    .build();
            adminRepository.save(admin);
            log.info("Default admin account created for {}. Please change the password after first login.", admin.getEmail());
        };
    }
}

