# ClassPulse — Interactive Classroom Frontend

A high-performance, teacher-focused interactive classroom platform inspired by **Wooclap**. Built with **React 19**, **JavaScript (ES6+)**, **Vite**, **React Router 7**, and **STOMP WebSocket** over SockJS, integrated with the Spring Boot backend.

---

## 1. Features & Architecture

- **Teacher Live Control Room**: Real-time activity lifecycle management (`DRAFT` → `ACTIVE` → `CLOSED`), live response aggregations, visibility toggles, and participant moderation.
- **Frictionless Student Experience**: Join via 6-character session codes or QR code scanning without requiring email accounts.
- **All 7 Classroom Activity Types**:
  1. **Multiple Choice Question (MCQ)**: Option validation, answer key reveal toggle, and live percentage progress bars.
  2. **Opinion Poll**: Real-time sentiment distribution with percentage bars and configurable vote revision.
  3. **Dynamic Word Cloud**: Live scaled word cloud with normalized frequencies and vibrant tag styling.
  4. **Open Question**: Free-text responses with teacher visibility and participant anonymity safeguards.
  5. **Random Student Picker**: Teacher-triggered student selection rounds with celebration animations, pool tracking, and duplicate prevention.
  6. **Brainstorming Board**: Interactive sticky-note idea collection with real-time live synchronization.
  7. **Prioritization / Ranking**: Touch-friendly and accessible up/down reordering with server-computed Borda count scores.
- **Bi-Directional STOMP WebSocket Messaging**: Real-time events on `/topic/sessions/{sessionId}` and `/topic/sessions/{sessionId}/activities/{activityId}` with automatic reconnection and REST state recovery.
- **Robust Security**: Enforces backend token authorization (`X-Teacher-Token`, `X-Teacher-Key`, `X-Participant-Token`), never exposes secret keys, and prevents IDOR.

---

## 2. Technology Stack

- **Framework**: React 19 (Functional Components + Hooks)
- **Language**: JavaScript (ES6+)
- **Build Tool**: Vite
- **Routing**: React Router DOM (v7)
- **HTTP Client**: Axios with centralized error normalization and binary blob handling
- **Real-Time Client**: `@stomp/stompjs` + `sockjs-client`
- **Icons**: `lucide-react`
- **Effects**: `canvas-confetti`
- **Styling**: Native CSS3 Design System with CSS variables, mobile-first responsive layout

---

## 3. Prerequisites

- **Node.js**: `v20+` or `v24+` (`v24.22.1` verified)
- **npm**: `v10+` (`v10.9.2` verified)
- **Java**: Java 21 (JDK 21.0.10) for running the backend
- **Maven**: Included via Maven Wrapper (`mvnw` / `mvnw.cmd`) in the backend

---

## 4. Environment Configuration

Create a `.env` file in the `classpulse-frontend` root (a `.env.example` is provided):

```env
# REST API Base URL
VITE_API_BASE_URL=http://localhost:8080/api/v1

# WebSocket / STOMP Broker Endpoint
VITE_WS_URL=http://localhost:8080/ws
```

---

## 5. Getting Started

### Step 1: Install Dependencies
```bash
# In classpulse-frontend/
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```
The application will launch at `http://localhost:3000`.

### Step 3: Run Production Build
```bash
npm run build
npm run preview
```

---

## 6. Running with the Spring Boot Backend

The frontend and backend operate as separate services communicating via REST and WebSockets.

### Start the Backend

1. Navigate to the backend directory:
   ```bash
   cd "C:\Users\Ashwani yadav\OneDrive\Desktop\classpulse-backend"
   ```

2. Start PostgreSQL:
   ```bash
   docker compose up -d postgres
   ```
   *Or ensure a local PostgreSQL server is running on port 5432 with database `classpulse`.*

3. Run the Spring Boot application:
   ```bash
   # Windows PowerShell
   .\mvnw.cmd spring-boot:run
   ```
   *Or build and run the executable fat JAR:*
   ```bash
   .\mvnw.cmd package -DskipTests
   java -jar target/classpulse-backend-0.0.1-SNAPSHOT.jar
   ```

4. Verify backend health:
   ```bash
   curl http://localhost:8080/actuator/health
   # Expected response: {"status":"UP"}
   ```

---

## 7. Authentication & User Workflows

### Teacher Workflow
1. Navigate to `http://localhost:3000/teacher`.
2. Configure or verify the `Teacher Master Key` (default for local dev: `dev-teacher-secret-key-change-in-production`).
3. Enter a session title and click **Create & Launch Session**.
4. The system requests `POST /api/v1/sessions` and securely stores the generated `teacherToken`.
5. Display the session QR code or copy the 6-character code (e.g. `ABC123`) for students.
6. Create activities from the 7 supported activity types and click **Launch Activity**.
7. Monitor live responses and toggle result visibility or answer keys when ready.

### Student Workflow
1. Navigate to `http://localhost:3000/join` (or scan the session QR code).
2. Enter the 6-character session join code and your display name (no email or password required).
3. The frontend verifies the session via `GET /api/v1/sessions/code/{joinCode}` and joins via `POST /api/v1/sessions/join`.
4. The returned `participantToken` is stored in session-scoped storage.
5. In `http://localhost:3000/student/sessions/{sessionId}`, participate in active quizzes, vote in polls, post brainstorming ideas, rank items, or await the random student picker.

---

## 8. WebSocket STOMP Topics & Events

| Topic Destination | Role | Description | Events Handled |
|---|---|---|---|
| `/topic/sessions/{sessionId}` | Shared | Session-level lifecycle | `ACTIVITY_ACTIVATED`, `ACTIVITY_CLOSED`, `SESSION_CLOSED` |
| `/topic/sessions/{sessionId}/activities/{activityId}` | Shared | Active activity interaction | `RESPONSE_SUBMITTED`, `RESULTS_UPDATED`, `WORD_CLOUD_UPDATED`, `BRAINSTORMING_IDEA_ADDED`, `PRIORITIZATION_UPDATED`, `RANDOM_PICKER_SELECTED`, `RESULT_VISIBILITY_CHANGED` |
| `/topic/sessions/{sessionId}/teacher` | Teacher | Teacher-only administrative notices | Private session alerts |

---

## 9. Troubleshooting

- **CORS Issues**: Ensure the backend allows `http://localhost:3000` via `classpulse.cors.allowed-origins=*` or `CORS_ALLOWED_ORIGINS=http://localhost:3000`.
- **WebSocket Connection Fails**: Check that backend is running and that `X-Teacher-Token` or `X-Participant-Token` is supplied in the STOMP connect headers.
- **Session 401/403 Errors**: Verify the `X-Teacher-Key` matches the backend's `TEACHER_MASTER_KEY` (`dev-teacher-secret-key-change-in-production`).
- **Binary QR Code Display**: QR codes are fetched directly as PNG binary blobs from `GET /api/v1/sessions/{id}/qr` and rendered via Object URLs to prevent URL encoding issues.
