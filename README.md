# User Management System (with Course Management)

A full-stack, database-backed User Management System built with **React (Vite) + Tailwind CSS** on the frontend and **Spring Boot 3 (Java 21) + MySQL** on the backend.

The key feature: clicking **View** on a user opens that user's details page and displays **only the courses belonging to that specific user** (fetched via `GET /api/users/{id}/courses`).

## Features

### User management (CRUD)
- Create, read, update, and delete users
- Validation (required fields, email format, max length)
- Duplicate email prevention (API + DB constraint)
- Search/filter users
- Confirmation dialog before delete

### Course management (per-user, CRUD)
- View courses for a selected user (`/users/:id`)
- Add, edit, and delete courses for that user
- Courses are stored with a `user_id` foreign key and always queried per user

### UI / UX
- Professional responsive admin dashboard (sidebar + navbar)
- Dashboard stats (total users, total courses, recent users) + chart
- Loading states, empty states, and toast notifications
- Graceful API error handling (no crashes on failed requests)

### Backend
- Clean layered architecture (controller â†’ service â†’ repository)
- DTO-based API (no entity recursion)
- Global exception handling with meaningful error responses
- CORS configured for `http://localhost:5173`
- Sample data seeding (only when the DB is empty)

## Tech Stack

**Frontend**
- React 19 + Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React icons
- React Hot Toast
- Recharts

**Backend**
- Java 21
- Spring Boot 3.4.x (Spring Web, Spring Data JPA, Validation)
- MySQL 8+
- Maven
- Lombok

## Project Structure

```text
user-management-system/
â”œâ”€â”€ backend/                  # Spring Boot (Maven) API
â”‚   â”œâ”€â”€ pom.xml
â”‚   â””â”€â”€ src/main/
â”‚       â”œâ”€â”€ java/com/example/usermanagement/
â”‚       â”‚   â”œâ”€â”€ config/       # CORS, sample data seeder
â”‚       â”‚   â”œâ”€â”€ controller/   # REST controllers
â”‚       â”‚   â”œâ”€â”€ dto/          # Request/response DTOs
â”‚       â”‚   â”œâ”€â”€ entity/       # JPA entities (User, Course)
â”‚       â”‚   â”œâ”€â”€ exception/    # Custom + global exception handler
â”‚       â”‚   â”œâ”€â”€ repository/   # Spring Data JPA repositories
â”‚       â”‚   â””â”€â”€ service/      # Business logic
â”‚       â””â”€â”€ resources/
â”‚           â””â”€â”€ application.properties
â”œâ”€â”€ frontend/                 # React + Vite app
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ components/       # Reusable UI components
â”‚       â”œâ”€â”€ layouts/          # Dashboard layout
â”‚       â”œâ”€â”€ pages/            # Dashboard, Users, UserDetails, Courses
â”‚       â””â”€â”€ services/         # Axios API client + resource services
â”œâ”€â”€ database/
â”‚   â””â”€â”€ schema.sql            # Optional DB creation script
â””â”€â”€ README.md
```

## Prerequisites

- **Node.js** 18+ (recommended 20+) and npm
- **Java** 21 (JDK)
- **Maven** 3.9+
- **MySQL** 8+ running locally

> Note: The backend uses `spring.jpa.hibernate.ddl-auto=update`, so tables are created/updated automatically.

## Database Setup

1. Make sure MySQL is running.
2. (Optional) Create the database manually using `database/schema.sql`:

   ```sql
   CREATE DATABASE IF NOT EXISTS user_management_db;
   ```

   The app will also create the database automatically if the MySQL user has permission (see the JDBC URL).

3. Default connection (edit as needed): `localhost:3306`, database `user_management_db`, user `root`.

## Backend Setup & Run

1. Open a terminal in the `backend` folder:
   ```bash
   cd backend
   ```

2. Configure database credentials.

   - The backend is preconfigured for local MySQL at `localhost:3306` with user `root`.
   - The password you provided has been set as the local default in `backend/src/main/resources/application.properties` (you can override it with the `DB_PASSWORD` environment variable).
   - If you prefer environment variables:

   **PowerShell (Windows):**
   ```powershell
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="<your-mysql-password>"
   ```

   **macOS/Linux:**
   ```bash
   export DB_USERNAME="root"
   export DB_PASSWORD="<your-mysql-password>"
   ```

3. Run the API:
   ```bash
   mvn spring-boot:run
   ```

   The backend starts on **http://localhost:8080**.

### Build a jar (optional)
```bash
mvn clean package
java -jar target/user-management-0.0.1-SNAPSHOT.jar
```

## Frontend Setup & Run

1. Open a terminal in the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

   The frontend runs on **http://localhost:5173**.

The frontend is preconfigured to call the API at `http://localhost:8080/api`. To override, create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

## REST API Endpoints

Base URL: `http://localhost:8080/api`

### Users
| Method | Endpoint            | Description          | Status |
|--------|---------------------|----------------------|--------|
| GET    | `/users`            | List all users       | 200    |
| GET    | `/users/{id}`       | Get a user by ID     | 200    |
| POST   | `/users`            | Create a user        | 201    |
| PUT    | `/users/{id}`       | Update a user        | 200    |
| DELETE | `/users/{id}`       | Delete a user        | 204    |

### Courses
| Method | Endpoint                    | Description                          | Status |
|--------|-----------------------------|--------------------------------------|--------|
| GET    | `/users/{userId}/courses`   | List courses for a specific user     | 200    |
| POST   | `/users/{userId}/courses`   | Add a course to a specific user      | 201    |
| GET    | `/courses`                  | List all courses (admin view)        | 200    |
| GET    | `/courses/{courseId}`       | Get a course by ID                   | 200    |
| PUT    | `/courses/{courseId}`       | Update a course                      | 200    |
| DELETE | `/courses/{courseId}`       | Delete a course                      | 204    |

### Example request bodies

**Create/Update User**
```json
{
  "name": "Abebe Kebede",
  "email": "abebe@gmail.com"
}
```

**Create/Update Course** (for `POST /api/users/{userId}/courses`)
```json
{
  "courseName": "Java Programming",
  "description": "Core Java concepts, OOP, and application development."
}
```

## How the "View user courses" requirement is satisfied

1. The Users page lists users from `GET /api/users`.
2. Clicking **View** navigates to `/users/:id`.
3. The User Details page loads:
   - the selected user via `GET /api/users/{id}`
   - **only that user's courses** via `GET /api/users/{id}/courses`
4. The backend enforces this by querying `courses WHERE user_id = :userId`.
5. Adding a course on this page posts to `POST /api/users/{userId}/courses`, so the course is saved with the correct `user_id`.

## Sample Data

On first run (when the `users` table is empty), the backend seeds:

- **Abebe Kebede** (abebe@gmail.com) â€” Java Programming, Database Management, Web Development
- **Hana Ali** (hana@gmail.com) â€” React Development, Computer Networks
- **Dawit Alemu** (dawit@gmail.com) â€” Python Programming, Artificial Intelligence

Seeding is skipped if users already exist (no duplicates on restart).

## Verification Checklist

- [ ] Backend starts and connects to MySQL
- [ ] `GET /api/users` returns users
- [ ] Create/edit/delete a user from the UI
- [ ] Click **View** on a user â†’ `/users/:id` shows that user's info
- [ ] The courses table shows **only** courses for that user
- [ ] Add/edit/delete a course for that user and confirm the list refreshes
- [ ] Refresh the page / restart the backend â†’ data persists in MySQL

## Troubleshooting

- **"Cannot reach the server" in the UI**: make sure the backend is running on port 8080.
- **MySQL connection errors**: verify credentials and that MySQL is running; confirm `DB_USERNAME`/`DB_PASSWORD`.
- **Port 8080 in use**: set `SERVER_PORT=8081` (and update `VITE_API_BASE_URL`).
- **CORS errors**: backend allows `http://localhost:5173` by default (see `CorsConfig`).

## Notes

- Do not commit real database passwords. Use environment variables for local/dev configuration.
- Lombok is used in the backend; if you open the backend in IntelliJ, enable annotation processing.

