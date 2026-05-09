# Mentor Project

A mentor/student project matching app with JWT auth, project requests, notifications, and real-time updates via Socket.io. The backend serves the static frontend from `frontend/`.

**Features**
- Mentor: add projects, view own projects, review requests, accept/reject students, view team members.
- Student: browse projects by domain, request a project, view team members, receive notifications.
- JWT-based authentication and role-based access control.
- Real-time notifications via Socket.io user rooms.

**Tech Stack**
- Node.js + Express
- MongoDB + Mongoose
- Socket.io
- HTML/CSS/JS frontend

**Project Structure**
- `backend/` API server, database models, controllers, routes, Socket.io
- `frontend/` static UI (HTML/CSS/JS)

Project Structure (tree)
```text
mentorproject1/
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    server.js
    socket.js
    .env
    package.json
  frontend/
    css/
    js/
    pages/
    index.html
    login.html
    signup.html
  README.md
```

**Setup**
1. Install backend dependencies:
   `cd backend`
   `npm install`
2. Create `backend/.env`:
   `PORT=5000`
   `MONGO_URI=mongodb://127.0.0.1:27017/mentorProject`
   `JWT_SECRET=your_secret_here`
3. Start the server:
   `npm run dev` (hot reload)
   `npm start`
4. Open the app:
   `http://localhost:5000/index.html`

**API**
Base URL: `http://localhost:5000`

Auth
- `POST /api/auth/register` body: `{ name, email, password, role }`
- `POST /api/auth/login` body: `{ email, password }`
- `GET /api/auth/profile` header: `Authorization: Bearer <token>`

Projects (mentor)
- `POST /api/projects/add` body: `{ title, description, domain, difficulty, contact, collaborationType, maxMembers }`
- `GET /api/projects/mentor`
- `GET /api/projects/requests`
- `PUT /api/projects/request/status` body: `{ projectId, studentId, status }` where status is `accepted` or `rejected`

Projects (student)
- `GET /api/projects/domain/:domain`
- `POST /api/projects/request/:projectId`

Projects (both)
- `GET /api/projects/:projectId/team`

Notifications
- `GET /api/notifications`

**Socket.io**
- Connect with JWT in `auth.token`.
- Join rooms with `join` to receive real-time events.
  - Use your user id room to receive `newNotification`.
  - Use a project id room to receive `receiveMessage`.

Events
- Client -> Server
  - `join` `{ roomId }` (frontend currently sends the raw room id)
  - `sendMessage` `{ projectId, senderId, senderName, message }`
- Server -> Client
  - `receiveMessage` `{ senderId, senderName, message, time }`
  - `newNotification` `{ message }`
