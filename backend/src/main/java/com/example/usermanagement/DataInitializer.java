
package com.example.usermanagement;

import com.example.usermanagement.entity.Admin;
import com.example.usermanagement.repository.AdminRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeAdmin(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,

            @Value("${APP_ADMIN_NAME:Administrator}")
            String adminName,

            @Value("${APP_ADMIN_EMAIL}")
            String adminEmail,

            @Value("${APP_ADMIN_PASSWORD}")
            String adminPassword,

            @Value("${APP_ADMIN_RESET_PASSWORD:false}")
            boolean resetPassword
    ) {
        return args -> {

            if (adminPassword == null || adminPassword.isBlank()
                    || adminPassword.length() < 12) {
                throw new IllegalStateException(
                        "APP_ADMIN_PASSWORD must contain at least 12 characters."
                );
            }

            var existingAdmin = adminRepository
                    .findByEmailIgnoreCase(adminEmail.trim());

            if (existingAdmin.isPresent()) {

                if (resetPassword) {
                    Admin admin = existingAdmin.get();

                    admin.setPassword(
                            passwordEncoder.encode(adminPassword)
                    );

                    adminRepository.save(admin);

                    System.out.println(
                            "Initial admin password updated successfully."
                    );
                } else {
                    System.out.println(
                            "Admin already exists. Password was not changed."
                    );
                }

            } else {

                Admin admin = Admin.builder()
                        .name(adminName)
                        .email(adminEmail.trim().toLowerCase())
                        .password(passwordEncoder.encode(adminPassword))
                        .role("ADMIN")
                        .build();

                adminRepository.save(admin);

                System.out.println(
                        "Initial admin account created successfully."
                );
            }
        };
    }
}
