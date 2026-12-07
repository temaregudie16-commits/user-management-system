-- User Management System - MySQL setup
-- The Spring Boot app is configured with createDatabaseIfNotExist=true, so this is optional.
-- You can run this manually if you prefer to create the database ahead of time.

CREATE DATABASE IF NOT EXISTS user_management_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE user_management_db;

-- Tables are created automatically by JPA/Hibernate (spring.jpa.hibernate.ddl-auto=update).
-- Sample users/courses are seeded automatically on first run when the users table is empty.

-- Manual verification queries:
-- SELECT * FROM users;
-- SELECT * FROM courses;
-- SELECT c.* FROM courses c WHERE c.user_id = 1;
