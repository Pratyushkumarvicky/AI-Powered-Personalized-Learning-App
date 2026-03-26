# 🎓 SmartTutor AI

**Enterprise AI-Powered Personalized Learning Platform**

SmartTutor AI is a full-stack learning management system that leverages Google Gemini AI for personalized education, featuring adaptive learning, live video classes, gamification, and multilingual support.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + Express.js |
| **Frontend** | React 18 + Tailwind CSS v4 |
| **Database** | MongoDB (Mongoose ODM) |
| **AI** | Google Gemini 2.0 Flash |
| **Real-time** | Socket.io |
| **Video** | Jitsi Meet (Free Instance) |
| **Payments** | Razorpay (Card, UPI, Netbanking) |
| **Auth** | JWT + bcrypt + RBAC |

---

## 📁 Project Structure

```
SmartTutor-AI/
├── backend/
│   ├── server.js           # Entry point
│   ├── config/             # DB, Gemini config
│   ├── models/             # 12 Mongoose models
│   ├── controllers/        # 12 controllers
│   ├── routes/             # 13 route files
│   ├── middleware/          # Auth, RBAC, upload, rate-limiter
│   ├── services/           # AI, adaptive learning, notifications
│   ├── socket/             # Socket.io handler
│   ├── utils/              # ID generators, validators
│   └── uploads/            # User uploads
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Router
│   │   ├── pages/          # Student, Teacher, Admin pages
│   │   ├── components/     # Reusable UI components
│   │   ├── layouts/        # Header, Footer, Sidebar
│   │   ├── context/        # Auth, Theme contexts
│   │   ├── api/            # Axios instance
│   │   └── utils/          # Helpers, constants
│   └── index.html
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key
- Razorpay account (for payments)

### 1. Clone & Configure

```bash
# Backend setup
cd backend
cp .env.example .env
# Edit .env with your credentials:
#   MONGODB_URI=your_mongo_connection_string
#   GEMINI_API_KEY=your_gemini_key
#   RAZORPAY_KEY_ID=your_razorpay_key
#   RAZORPAY_KEY_SECRET=your_razorpay_secret
```

### 2. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Run Development Servers

```bash
# Terminal 1 - Backend (port 5000)
cd backend
npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend
npm run dev
```

### 4. Access the App

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

### 5. Default Admin Login

```
Email:    admin@smarttutor.com
Password: SmartTutor@Admin2026
```

> The admin account is auto-seeded on first startup from `.env` credentials.

---

## 🎯 Features

### Authentication & Authorization
- JWT-based authentication with bcrypt password hashing
- Role-Based Access Control (RBAC): Admin, Teacher, Student
- Auto-generated unique user IDs (ST-XXXXXXXX, TC-XXXXXXXX, AD-XXXXXXXX)
- Session tracking and activity logs

### Admin Panel
- Add/remove students and teachers
- Create/manage courses with auto-generated course codes
- Set course pricing (free or paid)
- Assign multiple teachers per course
- Full system analytics dashboard
- View individual student history and performance

### Teacher Panel
- Create text/video/mixed lessons
- Build quizzes (MCQ, fill-in-blank, drag-and-drop, timed)
- Schedule and conduct live video classes via Jitsi
- View student analytics per course
- AI teaching assistant chatbot

### Student Panel
- Browse and enroll in courses (5 free, paid via Razorpay)
- View video/text lessons with multilingual support
- Attempt quizzes with instant grading and feedback
- Track progress with charts and graphs
- Earn XP, badges, and climb leaderboards
- Join live video classes
- AI learning assistant chatbot for doubt solving

### AI Features (Google Gemini)
- Context-aware student learning assistant
- Teacher's teaching assistant
- Lesson explanation in preferred language
- Adaptive difficulty recommendations

### Gamification
- XP points system
- Level progression
- 6 default badges (Common → Legendary)
- Daily streak tracking
- Leaderboard
- Daily challenges

### Payments (Razorpay)
- Course purchase with Card, UPI, Netbanking
- Secure payment verification with signature validation
- Transaction history tracking
- Auto-enrollment on successful payment

### Multilingual Support
- English, Hindi, Telugu, Tamil, Bengali
- Dynamic language switching
- AI-powered content translation

---

## 🌐 Deploy to Render

### Backend Deployment

1. Create a **Web Service** on [Render](https://render.com)
2. Connect your GitHub repository
3. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
4. Add environment variables (from `.env.example`)

### Frontend Deployment

1. Create a **Static Site** on Render
2. Connect your GitHub repository
3. Settings:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `frontend/dist`
4. Add environment variable:
   - `VITE_API_URL` = your backend Render URL

### Post-Deployment

1. Update `CLIENT_URL` in backend env to your frontend Render URL
2. Update the API proxy in `frontend/vite.config.js` or use the `VITE_API_URL` env variable
3. For production, update `frontend/src/api/axios.js`:
   ```js
   baseURL: import.meta.env.VITE_API_URL || '/api'
   ```

---

## ♿ Accessibility Compliance

- **WCAG 2.1**: High contrast UI, keyboard navigation, screen reader support, focus indicators, ARIA labels
- **ISO 9241**: Simple navigation, user-friendly design, low cognitive load
- All interactive elements have unique IDs
- Semantic HTML5 elements throughout

---

## 📋 Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | Token expiry (default: 7d) |
| `GEMINI_API_KEY` | Google Gemini API key |
| `RAZORPAY_KEY_ID` | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Admin login password |
| `ADMIN_NAME` | Admin display name |
| `CLIENT_URL` | Frontend URL for CORS |
| `JITSI_DOMAIN` | Jitsi server (default: meet.jit.si) |
| `SMTP_*` | Email config (stubbed) |

---

## 📄 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register user |
| POST | `/api/auth/login` | ❌ | Login |
| GET | `/api/auth/me` | ✅ | Get profile |
| GET | `/api/courses` | ❌ | List courses |
| POST | `/api/admin/add-course` | Admin | Create course |
| POST | `/api/teacher/lesson` | Teacher | Create lesson |
| POST | `/api/teacher/quiz` | Teacher | Create quiz |
| POST | `/api/student/enroll/:id` | Student | Enroll |
| POST | `/api/student/quiz/:id/submit` | Student | Submit quiz |
| POST | `/api/chat/ai` | ✅ | AI chatbot |
| POST | `/api/payment/create-order` | Student | Create payment |
| POST | `/api/payment/verify` | Student | Verify payment |
| GET | `/api/search?q=` | ✅ | Search |

---

## 📜 License

MIT License © 2026 SmartTutor AI
